import React, { useState } from "react";
import { getCrowdfundingContract } from "../blockchain/contract";
import { ethers } from "ethers";
import { useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const CreateCampaign = () => {
  const [form, setForm] = useState({
    title: "",
    description: "",
    goal: "",
    deadlineDate: null,
    deadlineTime: "",
  });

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

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleDateChange = (date) => {
    setForm({ ...form, deadlineDate: date });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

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
      goalInWei,
      deadline
    );

    await tx.wait();
    alert("✅ Campaign created!");
    navigate("/");
  };

  return (
    <div className="max-w-2xl mx-auto mt-16 p-10 lux-card lux-shadow lux-border text-white">
      <h2 className="text-4xl font-extrabold mb-8 lux-gold drop-shadow-lg">🎯 Create Campaign</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        {["title", "description", "goal"].map((field) => (
          <input
            key={field}
            name={field}
            type={field === "goal" ? "number" : "text"}
            placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
            className="w-full p-4 rounded-xl bg-gray-900 border-2 border-purple-700 placeholder-gray-400 text-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition"
            onChange={handleChange}
            value={form[field]}
            required
          />
        ))}
        {/* Deadline calendar and time dropdown */}
        <div className="flex gap-4">
          <div className="flex-1">
            <DatePicker
              selected={form.deadlineDate}
              onChange={handleDateChange}
              minDate={new Date(Date.now() + 86400000)}
              placeholderText="Select Date"
              className="w-full p-4 rounded-xl bg-gray-900 border-2 border-purple-700 text-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition lux-border"
              calendarClassName="lux-card lux-shadow lux-border"
              popperClassName="lux-card lux-shadow lux-border"
              dateFormat="yyyy-MM-dd"
              required
            />
          </div>
          <select
            name="deadlineTime"
            className="flex-1 p-4 rounded-xl bg-gray-900 border-2 border-purple-700 text-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition lux-border"
            onChange={handleChange}
            value={form.deadlineTime}
            required
          >
            <option value="" disabled>Select Time</option>
            {timeOptions.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="w-full lux-bg-gold hover:bg-yellow-300 text-purple-900 font-extrabold py-4 px-4 rounded-xl shadow-lg text-xl transition"
        >
          🚀 Launch
        </button>
      </form>
    </div>
  );
};

export default CreateCampaign;
