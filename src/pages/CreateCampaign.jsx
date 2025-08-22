import React, { useState, useRef } from "react";
import { getCrowdfundingContract } from "../blockchain/contract";
import { ethers } from "ethers";
import { useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import imageStorage from "../utils/imageStorage";

const CreateCampaign = () => {
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    goal: "",
    deadlineDate: null,
    deadlineTime: "",
  });

  const [images, setImages] = useState([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  // Generate time options every 30 minutes
  const timeOptions = Array.from({ length: 48 }, (_, i) => {
    const h = String(Math.floor(i / 2)).padStart(2, '0');
    const m = i % 2 === 0 ? '00' : '30';
    return {
      value: `${h}:${m}`,
      label: `${h}:${m}`
    };
  });

  const categories = [
    { value: "food donations", label: "🍽️ Food Donations", description: "Help provide meals and food security" },
    { value: "schools", label: "🏫 Schools", description: "Support educational initiatives" },
    { value: "healthcare", label: "🏥 Healthcare", description: "Fund medical treatments and facilities" },
    { value: "startup", label: "🚀 Startup", description: "Invest in innovative business ideas" }
  ];

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleDateChange = (date) => {
    setForm({ ...form, deadlineDate: date });
  };

  // Image handling functions
  const handleImageUpload = (files) => {
    const validFiles = Array.from(files).filter(file => {
      try {
        imageStorage.validateImage(file);
        return true;
      } catch (error) {
        alert(error.message);
        return false;
      }
    });

    const newImages = validFiles.map(file => ({
      id: Date.now() + Math.random(),
      file: file,
      preview: URL.createObjectURL(file),
      name: file.name,
      size: file.size
    }));

    setImages(prev => [...prev, ...newImages]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    handleImageUpload(files);
  };

  const removeImage = (imageId) => {
    setImages(prev => {
      const imageToRemove = prev.find(img => img.id === imageId);
      if (imageToRemove) {
        URL.revokeObjectURL(imageToRemove.preview);
      }
      return prev.filter(img => img.id !== imageId);
    });
  };

  const openFileSelector = () => {
    fileInputRef.current?.click();
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.category) {
      alert("Please select a category for your campaign!");
      return;
    }

    if (images.length === 0) {
      alert("Please upload at least one image for your campaign!");
      return;
    }

    // Simulate upload progress
    setUploadProgress(0);
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 100);

    try {
      const contract = getCrowdfundingContract();
      const goalInWei = ethers.utils.parseEther(form.goal);
      
      // Combine date and time into a single timestamp
      let deadline = null;
      if (form.deadlineDate && form.deadlineTime) {
        const [hours, minutes] = form.deadlineTime.split(":");
        const date = new Date(form.deadlineDate);
        date.setHours(Number(hours), Number(minutes), 0, 0);
        deadline = Math.floor(date.getTime() / 1000);
      }

      const tx = await contract.createCampaign(
        form.title,
        form.description,
        form.category,
        goalInWei,
        deadline
      );

      await tx.wait();
      
      // Store images locally (in production, this would be IPFS or cloud storage)
      try {
        // Get the campaign ID from the transaction receipt
        const campaignId = await contract.campaignCount() - 1; // Newest campaign ID
        const imageFiles = images.map(img => img.file);
        await imageStorage.storeCampaignImages(campaignId.toString(), imageFiles);
        console.log('Images stored successfully for campaign:', campaignId);
        
        // Trigger a storage event to notify other components
        window.dispatchEvent(new StorageEvent('storage', {
          key: 'chainraise_campaign_images',
          newValue: JSON.stringify(imageStorage.images)
        }));
      } catch (error) {
        console.error('Error storing images:', error);
        // Continue even if image storage fails
      }
      
      // Complete upload progress
      setUploadProgress(100);
      setTimeout(() => {
        const categoryName = categories.find(cat => cat.value === form.category)?.label || form.category;
        alert(`✅ Campaign created successfully!\n\nRedirecting you to the ${categoryName} category to view your campaign...`);
        // Redirect to the category page to show the newly created campaign
        const categoryUrl = form.category.toLowerCase().replace(/\s+/g, '-');
        navigate(`/category/${categoryUrl}`);
      }, 500);

    } catch (error) {
      console.error("Error creating campaign:", error);
      alert("❌ Failed to create campaign. Please try again.");
      setUploadProgress(0);
    }
  };

  return (
    <div className="relative z-10 max-w-4xl mx-auto mt-16 p-10 text-white">
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-10 shadow-2xl">
        <h2 className="text-4xl md:text-5xl font-extrabold mb-8 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 bg-clip-text text-transparent drop-shadow-2xl text-center">🎯 Create Campaign</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Campaign Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-6">
              {["title", "description", "goal"].map((field) => (
                <div key={field}>
                  <label className="block text-sm font-medium text-white/80 mb-2 capitalize">
                    {field === "goal" ? "Funding Goal (ETH)" : field}
                  </label>
                  {field === "description" ? (
                    <textarea
                      name={field}
                      placeholder={field === "goal" ? "0.1" : `Enter ${field}...`}
                      className="w-full p-4 rounded-xl bg-white/10 border-2 border-white/20 placeholder-white/40 text-lg focus:outline-none focus:ring-2 focus:ring-yellow-400/50 focus:border-yellow-400 transition-all duration-300 resize-none backdrop-blur-sm"
                      rows="4"
                      onChange={handleChange}
                      value={form[field]}
                      required
                    />
                  ) : (
                    <input
                      name={field}
                      type={field === "goal" ? "number" : "text"}
                      step={field === "goal" ? "0.01" : undefined}
                      min={field === "goal" ? "0.01" : undefined}
                      placeholder={field === "goal" ? "0.1" : `Enter ${field}...`}
                      className="w-full p-4 rounded-xl bg-white/10 border-2 border-white/20 placeholder-white/40 text-lg focus:outline-none focus:ring-2 focus:ring-yellow-400/50 focus:border-yellow-400 transition-all duration-300 backdrop-blur-sm"
                      onChange={handleChange}
                      value={form[field]}
                      required
                    />
                  )}
                </div>
              ))}

              {/* Category Selection */}
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Campaign Category *
                </label>
                <select
                  name="category"
                  className="w-full p-4 rounded-xl bg-white/10 border-2 border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-yellow-400/50 focus:border-yellow-400 transition-all duration-300 backdrop-blur-sm"
                  onChange={handleChange}
                  value={form.category}
                  required
                  style={{
                    color: 'white',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)'
                  }}
                >
                  <option value="" disabled style={{ backgroundColor: '#1f2937', color: 'white' }}>Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat.value} value={cat.value} style={{ backgroundColor: '#1f2937', color: 'white' }}>
                      {cat.label}
                    </option>
                  ))}
                </select>
                {form.category && (
                  <p className="text-sm text-white/60 mt-2">
                    {categories.find(cat => cat.value === form.category)?.description}
                  </p>
                )}
              </div>
            </div>

            {/* Image Upload Section */}
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Campaign Images *
                </label>
                
                {/* Drag & Drop Zone */}
                <div
                  className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-300 cursor-pointer ${
                    isDragOver
                      ? 'border-yellow-400 bg-yellow-400/10'
                      : 'border-white/30 hover:border-white/50'
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={openFileSelector}
                >
                  <div className="text-4xl mb-4">📸</div>
                  <p className="text-white/80 mb-2">
                    {isDragOver ? "Drop images here!" : "Drag & drop images or click to select"}
                  </p>
                  <p className="text-sm text-white/60">
                    Supports: JPG, PNG, GIF (Max 5MB each)
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e.target.files)}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Deadline Selection */}
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Campaign Deadline *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <DatePicker
                    selected={form.deadlineDate}
                    onChange={handleDateChange}
                    placeholderText="Select Date"
                    minDate={new Date()}
                    className="w-full p-3 rounded-lg bg-white/10 border-2 border-white/20 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 focus:border-yellow-400 transition-all duration-300 backdrop-blur-sm"
                    wrapperClassName="w-full"
                    calendarClassName="!bg-gray-800 !border-white/20 !text-white"
                    popperClassName="!bg-gray-800 !border-white/20"
                    style={{
                      color: 'white',
                      backgroundColor: 'rgba(255, 255, 255, 0.1)'
                    }}
                  />
                  <select
                    name="deadlineTime"
                    className="w-full p-3 rounded-lg bg-white/10 border-2 border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-yellow-400/50 focus:border-yellow-400 transition-all duration-300 backdrop-blur-sm"
                    onChange={handleChange}
                    value={form.deadlineTime}
                    required
                    style={{
                      color: 'white',
                      backgroundColor: 'rgba(255, 255, 255, 0.1)'
                    }}
                  >
                    <option value="" style={{ backgroundColor: '#1f2937', color: 'white' }}>Select Time</option>
                    {timeOptions.map((time) => (
                      <option key={time.value} value={time.value} style={{ backgroundColor: '#1f2937', color: 'white' }}>
                        {time.value}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Upload Progress */}
              {uploadProgress > 0 && (
                <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
                  <div className="flex justify-between text-sm text-white/80 mb-2">
                    <span>Uploading...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-white/20 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-yellow-400 to-orange-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <div className="text-center pt-6">
            <button
              type="submit"
              disabled={uploadProgress > 0}
              className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-300 hover:to-orange-400 disabled:from-gray-400 disabled:to-gray-500 px-12 py-4 rounded-full text-xl font-bold shadow-2xl hover:shadow-yellow-500/25 transition-all duration-300 transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed text-gray-900"
            >
              {uploadProgress > 0 ? "Creating Campaign..." : "🚀 Launch Campaign"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateCampaign;
