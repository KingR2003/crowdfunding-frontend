import React, { useEffect, useState } from "react";
import { getCrowdfundingContract } from "../blockchain/contract";
import { ethers } from "ethers";
import CategoryCard from "../components/CategoryCard";
import foodImage from "../assets/food.jpg";
import schoolImage from "../assets/school.jpg";
import healthcareImage from "../assets/healthcare.jpg";
import startupImage from "../assets/startup.jpg";

const Home = () => {
  const [categoryCounts, setCategoryCounts] = useState({
    'food donations': 0,
    'schools': 0,
    'healthcare': 0,
    'startup': 0
  });

  // ✅ Connect wallet & track changes
  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({
          method: "eth_requestAccounts",
        });
        // Wallet connected
      } catch (err) {
        console.error("Wallet connection failed", err);
      }
    } else {
      alert("Please install MetaMask");
    }
  };

  useEffect(() => {
    if (window.ethereum?.selectedAddress) {
      // Wallet connected
    }

    // Listen to account change
    window.ethereum?.on("accountsChanged", (accounts) => {
      if (accounts.length > 0) {
        // Account changed
      } else {
        // Account disconnected
      }
    });
  }, []);

  // ✅ Fetch category counts only
  const fetchCategoryCounts = async () => {
    try {
      const contract = getCrowdfundingContract();
      const count = await contract.campaignCount();
      const counts = { ...categoryCounts };

      for (let i = 1; i <= count; i++) {
        try {
          const campaign = await contract.getCampaign(i);
          const owner = campaign[0];

          // ✅ Filter out invalid/deleted campaigns
          if (
            !owner ||
            owner === "0x0000000000000000000000000000000000000000"
          ) {
            continue;
          }

          const category = campaign[3]; // category is now at index 3
          
          // Update category counts
          if (counts.hasOwnProperty(category.toLowerCase())) {
            counts[category.toLowerCase()]++;
          }
        } catch (err) {
          console.warn(`Skipping campaign ${i}`, err);
        }
      }

      setCategoryCounts(counts);
    } catch (err) {
      console.error("Error fetching category counts:", err);
    }
  };

  useEffect(() => {
    fetchCategoryCounts();
  }, []);

  const categories = [
    {
      category: "Food Donations",
      icon: "",
      description: "Help provide meals and food security to those in need. Support food banks, community kitchens, and hunger relief programs.",
      gradient: "from-orange-500 to-red-500",
      count: categoryCounts['food donations'],
      image: foodImage
    },
    {
      category: "Schools",
      icon: "",
      description: "Support educational initiatives, school infrastructure, student programs, and learning resources for better education.",
      gradient: "from-blue-500 to-indigo-500",
      count: categoryCounts['schools'],
      image: schoolImage
    },
    {
      category: "Healthcare",
      icon: "",
      description: "Fund medical treatments, healthcare facilities, research projects, and health awareness programs for better community health.",
      gradient: "from-green-500 to-teal-500",
      count: categoryCounts['healthcare'],
      image: healthcareImage
    },
    {
      category: "Startup",
      icon: "",
      description: "Invest in innovative business ideas, support entrepreneurs, and help bring creative solutions to market.",
      gradient: "from-purple-500 to-pink-500",
      count: categoryCounts['startup'],
      image: startupImage
    }
  ];

  return (
    <div className="relative z-10 max-w-6xl mx-auto mt-10 px-4 text-white">
      {/* Page Header */}
      <div className="text-center mb-16">
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-12 mb-8">
          <h1 className="text-5xl md:text-6xl font-extrabold mb-6 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 bg-clip-text text-transparent drop-shadow-2xl">
            Explore Campaign Categories
          </h1>
          <p className="text-xl md:text-2xl text-white/80 max-w-3xl mx-auto leading-relaxed">
            Choose a category that resonates with you and discover amazing campaigns that are making a difference
          </p>
        </div>
      </div>

      {/* Categories Section */}
      <div className="mb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {categories.map((cat, index) => (
            <CategoryCard
              key={index}
              category={cat.category}
              icon={cat.icon}
              description={cat.description}
              gradient={cat.gradient}
              campaignCount={cat.count}
              image={cat.image}
            />
          ))}
        </div>
      </div>

      {/* Call to Action */}
      <div className="text-center py-16">
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-12">
          <h3 className="text-3xl md:text-4xl font-bold mb-6 bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
            Ready to Make a Difference?
          </h3>
          <p className="text-white/80 mb-8 text-lg max-w-2xl mx-auto">
            Choose a category that resonates with you and explore amazing campaigns
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/create"
              className="inline-block bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-300 hover:to-orange-400 font-bold px-8 py-4 rounded-full shadow-2xl text-lg hover:shadow-yellow-500/25 transition-all duration-300 transform hover:scale-105 text-gray-900"
            >
              🚀 Create Your Campaign
            </a>
            <a
              href="#categories"
              className="inline-block bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 font-bold px-8 py-4 rounded-full shadow-xl text-lg transition-all duration-300 transform hover:scale-105"
            >
              🔍 Browse Categories
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
