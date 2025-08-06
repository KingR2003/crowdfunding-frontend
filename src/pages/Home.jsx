import React, { useEffect, useState } from "react";
import { getCrowdfundingContract } from "../blockchain/contract";
import { ethers } from "ethers";

const Home = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [donationAmounts, setDonationAmounts] = useState({});
  const [connectedWallet, setConnectedWallet] = useState("");

  // ✅ Connect wallet & track changes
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

  // ✅ Fetch valid campaigns
  const fetchCampaigns = async () => {
    try {
      const contract = getCrowdfundingContract();
      const count = await contract.campaignCount();
      const campaignList = [];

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

          campaignList.push({
            id: i,
            owner: campaign[0],
            title: campaign[1],
            description: campaign[2],
            goal: parseFloat(ethers.utils.formatEther(campaign[3])),
            deadline: parseInt(campaign[4]),
            amountCollected: parseFloat(ethers.utils.formatEther(campaign[5])),
            donors: campaign[6],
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
      fetchCampaigns();
    } catch (err) {
      console.error("❌ Donation failed:", err);
      alert("❌ Donation failed. See console for details.");
    }
  };

  const handleWithdraw = async (id) => {
    try {
      const contract = getCrowdfundingContract();
      const tx = await contract.withdrawFunds(id);
      await tx.wait();
      alert("✅ Funds withdrawn successfully!");
      fetchCampaigns();
    } catch (err) {
      console.error("❌ Withdraw failed:", err);
      alert("❌ Failed to withdraw. Are you the owner?");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this campaign?")) return;

    try {
      const contract = getCrowdfundingContract();
      const tx = await contract.deleteCampaign(id);
      await tx.wait();
      alert("🗑️ Campaign deleted successfully!");
      fetchCampaigns();
    } catch (err) {
      console.error("❌ Delete failed:", err);
      alert("❌ Failed to delete campaign.");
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
    fetchCampaigns();
  }, []);

  return (
    <div className="max-w-6xl mx-auto mt-10 px-4 text-white">
      {/* Hero */}
      <div className="lux-gradient p-12 rounded-3xl mb-12 lux-shadow lux-border text-white flex flex-col md:flex-row justify-between items-center gap-8">
        <div>
          <h1 className="text-5xl font-extrabold mb-4 lux-gold drop-shadow-lg">🌍 Welcome to <span className="text-white">Chainraise</span></h1>
          <p className="text-xl mb-8 text-white/90 font-medium">A decentralized crowdfunding platform powered by <span className="lux-gold">Ethereum</span> & UPI.</p>
          <a
            href="/create"
            className="inline-block lux-bg-gold font-bold px-8 py-4 rounded-full shadow-xl text-lg hover:bg-yellow-300 transition"
          >
            🚀 Launch a Campaign
          </a>
        </div>
        <div className="flex flex-col items-center">
          <div className="w-40 h-40 rounded-full lux-card flex items-center justify-center text-6xl mb-4">💎</div>
          <span className="text-lg text-white/80">Luxury for a cause</span>
        </div>
      </div>
      {/* Campaigns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 mt-10">
        {campaigns.map((c, idx) => (
          <div key={idx} className="lux-card p-8 flex flex-col gap-4">
            <h3 className="text-2xl font-bold lux-gold mb-2">{c.title}</h3>
            <p className="text-white/90 mb-2">{c.description}</p>
            <div className="flex justify-between items-center mb-2">
              <span className="font-semibold">Goal:</span>
              <span className="lux-gold font-bold">Ξ {c.goal}</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="font-semibold">Deadline:</span>
              <span className="text-white/80">{new Date(Number(c.deadline) * 1000).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between items-center mb-4">
              <span className="font-semibold">Raised:</span>
              <span className="text-green-400 font-bold">Ξ {c.amountCollected}</span>
            </div>
            {/* Donate Option */}
            <div className="flex gap-2 mb-2">
              <input
                type="number"
                min="0.0001"
                step="0.0001"
                placeholder="ETH Amount"
                className="flex-1 px-3 py-2 rounded bg-gray-800 text-white border border-gray-700 focus:outline-none"
                value={donationAmounts[c.id] || ""}
                onChange={e => setDonationAmounts({ ...donationAmounts, [c.id]: e.target.value })}
                disabled={loading}
              />
              <button
                onClick={() => handleDonate(c.id)}
                className="lux-bg-gold px-4 py-2 rounded-full font-bold shadow hover:bg-yellow-300 transition"
                disabled={loading}
              >
                Donate
              </button>
            </div>
            <button
              onClick={() => handleViewDonors(c.id)}
              className="lux-bg-gold px-4 py-2 rounded-full font-bold shadow hover:bg-yellow-300 transition"
            >
              View Donors
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;
