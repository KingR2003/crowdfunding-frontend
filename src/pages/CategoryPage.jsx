import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getCrowdfundingContract } from "../blockchain/contract";
import { ethers } from "ethers";

const CategoryPage = () => {
  const { category } = useParams();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [donationAmounts, setDonationAmounts] = useState({});
  const [connectedWallet, setConnectedWallet] = useState("");

  // Decode category from URL and map to display name
  const getCategoryDisplayName = (urlCategory) => {
    const categoryMap = {
      'food-donations': 'Food Donations',
      'schools': 'Schools',
      'healthcare': 'Healthcare',
      'startup': 'Startup'
    };
    return categoryMap[urlCategory] || urlCategory.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const displayCategory = getCategoryDisplayName(category);

  // Connect wallet & track changes
  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({
          method: "eth_requestAccounts",
        });
        setConnectedWallet(accounts[0].toLowerCase());
      } catch (err) {
        console.error("Wallet connection failed", err);
      }
    } else {
      alert("Please install MetaMask");
    }
  };

  useEffect(() => {
    if (window.ethereum?.selectedAddress) {
      setConnectedWallet(window.ethereum.selectedAddress.toLowerCase());
    }

    // Listen to account change
    window.ethereum?.on("accountsChanged", (accounts) => {
      if (accounts.length > 0) {
        setConnectedWallet(accounts[0].toLowerCase());
      } else {
        setConnectedWallet("");
      }
    });
  }, []);

  // Fetch campaigns by category
  const fetchCampaignsByCategory = async () => {
    try {
      const contract = getCrowdfundingContract();
      const count = await contract.campaignCount();
      const campaignList = [];

      // Map URL category to contract category
      const categoryMap = {
        'food-donations': 'food donations',
        'schools': 'schools',
        'healthcare': 'healthcare',
        'startup': 'startup'
      };
      
      const contractCategory = categoryMap[category] || category.replace(/-/g, ' ');

      for (let i = 1; i <= count; i++) {
        try {
          const campaign = await contract.getCampaign(i);
          const owner = campaign[0];

          // Filter out invalid/deleted campaigns and filter by category
          if (
            !owner ||
            owner === "0x0000000000000000000000000000000000000000" ||
            campaign[3].toLowerCase() !== contractCategory.toLowerCase() // category is now at index 3
          ) {
            continue;
          }

          campaignList.push({
            id: i,
            owner: campaign[0],
            title: campaign[1],
            description: campaign[2],
            category: campaign[3],
            goal: parseFloat(ethers.utils.formatEther(campaign[4])),
            deadline: parseInt(campaign[5]),
            amountCollected: parseFloat(ethers.utils.formatEther(campaign[6])),
            donors: campaign[7],
          });
        } catch (err) {
          console.warn(`Skipping campaign ${i}`, err);
        }
      }

      setCampaigns(campaignList.reverse());
    } catch (err) {
      console.error("Error fetching campaigns:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDonate = async (id) => {
    try {
      const amount = donationAmounts[id];
      if (!amount || parseFloat(amount) <= 0) {
        return alert("Please enter a valid ETH amount");
      }

      const contract = getCrowdfundingContract();
      const tx = await contract.donateToCampaign(id, {
        value: ethers.utils.parseEther(amount),
      });
      await tx.wait();
      alert("✅ Donation successful!");
      setDonationAmounts({ ...donationAmounts, [id]: "" });
      fetchCampaignsByCategory();
    } catch (err) {
      console.error("❌ Donation failed:", err);
      alert("❌ Donation failed. See console for details.");
    }
  };

  const handleViewDonors = async (id) => {
    try {
      const contract = getCrowdfundingContract();
      const donors = await contract.getDonors(id);
      alert(`🧑‍🤝‍🧑 Donors:\n${donors.join("\n")}`);
    } catch (err) {
      console.error("Failed to fetch donors", err);
      alert("❌ Could not fetch donors.");
    }
  };

  useEffect(() => {
    fetchCampaignsByCategory();
  }, [category]);

  const getCategoryIcon = (cat) => {
    const icons = {
      'food donations': '🍽️',
      'schools': '🏫',
      'healthcare': '🏥',
      'startup': '🚀'
    };
    return icons[cat.toLowerCase()] || '📋';
  };

  const getCategoryColor = (cat) => {
    const colors = {
      'food donations': 'from-orange-500 to-red-500',
      'schools': 'from-blue-500 to-indigo-500',
      'healthcare': 'from-green-500 to-teal-500',
      'startup': 'from-purple-500 to-pink-500'
    };
    return colors[cat.toLowerCase()] || 'from-gray-500 to-gray-600';
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto mt-10 px-4 text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-yellow-400 mx-auto"></div>
          <p className="mt-4 text-xl">Loading {displayCategory} campaigns...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10 max-w-6xl mx-auto mt-10 px-4 text-white">
      {/* Category Header */}
      <div className={`bg-gradient-to-r ${getCategoryColor(displayCategory)} p-12 rounded-3xl mb-12 shadow-2xl border border-white/20 text-white text-center relative overflow-hidden`}>
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white rounded-full blur-2xl"></div>
        </div>
        
        <div className="relative z-10">
          <div className="text-6xl mb-4">{getCategoryIcon(displayCategory)}</div>
          <h1 className="text-5xl font-extrabold mb-4">{displayCategory} Campaigns</h1>
          <p className="text-xl mb-8 text-white/90 font-medium">
            Discover and support amazing {displayCategory.toLowerCase()} initiatives
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/home"
              className="inline-block bg-white/20 backdrop-blur-sm font-bold px-6 py-3 rounded-full shadow-xl text-lg hover:bg-white/30 transition-all duration-300 transform hover:scale-105 border border-white/30"
            >
              ← Back to Categories
            </Link>
            <Link
              to="/create"
              className="inline-block bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-300 hover:to-orange-400 font-bold px-6 py-3 rounded-full shadow-xl text-lg hover:shadow-yellow-500/25 transition-all duration-300 transform hover:scale-105 text-gray-900"
            >
              🚀 Create Campaign
            </Link>
          </div>
        </div>
      </div>

      {/* Success Message for New Campaigns */}
      {campaigns.length > 0 && (
        <div className="bg-green-500/20 border border-green-500/30 rounded-2xl p-6 mb-8 text-center backdrop-blur-sm">
          <div className="text-4xl mb-3">🎉</div>
          <h3 className="text-xl font-bold text-green-400 mb-2">Campaigns Available!</h3>
          <p className="text-white/80">
            Discover and support amazing {displayCategory.toLowerCase()} initiatives. 
            {campaigns.length === 1 ? ' There\'s 1 campaign' : ` There are ${campaigns.length} campaigns`} waiting for your support!
          </p>
        </div>
      )}

      {/* Campaigns Count */}
      <div className="text-center mb-8">
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 inline-block">
          <p className="text-xl text-white/80">
            Found <span className="bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent font-bold">{campaigns.length}</span> campaign{campaigns.length !== 1 ? 's' : ''} in {displayCategory}
          </p>
        </div>
      </div>

      {/* Campaigns Grid */}
      {campaigns.length === 0 ? (
        <div className="text-center py-16">
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-12 max-w-2xl mx-auto">
            <div className="text-6xl mb-4">😔</div>
            <h3 className="text-2xl font-bold mb-4">No campaigns found yet</h3>
            <p className="text-white/70 mb-8">Be the first to create a campaign in this category!</p>
            <Link
              to="/create"
              className="inline-block bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-300 hover:to-orange-400 font-bold px-8 py-4 rounded-full shadow-xl text-lg hover:shadow-yellow-500/25 transition-all duration-300 transform hover:scale-105 text-gray-900"
            >
              🚀 Create First Campaign
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
          {campaigns.map((c, idx) => (
            <div key={idx} className="bg-white/5 backdrop-blur-md border border-white/10 p-8 rounded-3xl flex flex-col gap-4 hover:scale-105 transition-all duration-300 hover:bg-white/10">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">{getCategoryIcon(c.category)}</span>
                <span className="text-sm bg-yellow-500/20 text-yellow-400 px-3 py-1 rounded-full font-medium backdrop-blur-sm">
                  {c.category}
                </span>
              </div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent mb-2">{c.title}</h3>
              <p className="text-white/90 mb-2">{c.description}</p>
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold text-white/80">Goal:</span>
                <span className="text-yellow-400 font-bold">Ξ {c.goal}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold text-white/80">Deadline:</span>
                <span className="text-white/80">{new Date(Number(c.deadline) * 1000).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between items-center mb-4">
                <span className="font-semibold text-white/80">Raised:</span>
                <span className="text-green-400 font-bold">Ξ {c.amountCollected}</span>
              </div>
              
              {/* Progress Bar */}
              <div className="w-full bg-gray-700/50 rounded-full h-2 mb-4">
                <div 
                  className="bg-gradient-to-r from-yellow-400 to-yellow-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min((c.amountCollected / c.goal) * 100, 100)}%` }}
                ></div>
              </div>
              
              {/* Donate Option */}
              <div className="flex gap-2 mb-2">
                <input
                  type="number"
                  min="0.0001"
                  step="0.0001"
                  placeholder="ETH Amount"
                  className="flex-1 px-3 py-3 rounded-lg bg-white/10 text-white border border-white/20 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20 backdrop-blur-sm"
                  value={donationAmounts[c.id] || ""}
                  onChange={e => setDonationAmounts({ ...donationAmounts, [c.id]: e.target.value })}
                  disabled={loading}
                />
                <button
                  onClick={() => handleDonate(c.id)}
                  className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-300 hover:to-orange-400 px-4 py-3 rounded-lg font-bold shadow-lg hover:shadow-yellow-500/25 transition-all duration-300 transform hover:scale-105 text-gray-900"
                  disabled={loading}
                >
                  Donate
                </button>
              </div>
              
              <button
                onClick={() => handleViewDonors(c.id)}
                className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 px-4 py-3 rounded-lg font-bold shadow-lg transition-all duration-300 transform hover:scale-105"
              >
                View Donors
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Bottom Navigation */}
      <div className="text-center mt-16 py-8">
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-8">
          <p className="text-white/60 mb-4 text-lg">Explore other categories</p>
          <div className="flex flex-wrap justify-center gap-4">
            {['food-donations', 'schools', 'healthcare', 'startup'].map((cat) => (
              cat !== category && (
                <Link
                  key={cat}
                  to={`/category/${cat}`}
                  className="inline-block bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 font-medium px-4 py-2 rounded-full transition-all duration-300 transform hover:scale-105"
                >
                  {getCategoryDisplayName(cat)}
                </Link>
              )
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryPage;
