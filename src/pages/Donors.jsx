import React, { useState, useEffect } from 'react';
import { getCrowdfundingContract } from '../blockchain/contract';
import { ethers } from 'ethers';

const Donors = () => {
  const [donors, setDonors] = useState([]);
  const [filteredDonors, setFilteredDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('campaigns'); // 'campaigns' or 'name'
  const [categoryFilter, setCategoryFilter] = useState('all'); // 'all' or specific category

  useEffect(() => {
    fetchDonors();
  }, []);

  useEffect(() => {
    let filtered = donors;
    
    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(donor => 
        donor.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        donor.shortAddress.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Sort donors
    filtered.sort((a, b) => {
      if (sortBy === 'campaigns') {
        return b.campaigns - a.campaigns;
      } else {
        return a.address.localeCompare(b.address);
      }
    });
    
    setFilteredDonors(filtered);
  }, [donors, searchTerm, sortBy]);

  const fetchDonors = async () => {
    try {
      if (!refreshing) {
        setLoading(true);
      }
      setRefreshing(true);
      setError(null);
      const contract = getCrowdfundingContract();
      const campaignCount = await contract.campaignCount();
      
      const allDonors = new Map(); // Use Map to track donor details with categories

      // Fetch donors from all campaigns (start from 1, not 0)
      for (let i = 1; i <= campaignCount; i++) {
        try {
          const campaign = await contract.getCampaign(i);
          const owner = campaign[0];
          
          // Skip invalid/deleted campaigns
          if (!owner || owner === "0x0000000000000000000000000000000000000000") {
            continue;
          }

          const title = campaign[1];
          const description = campaign[2];
          const category = campaign[3]; // category is now at index 3
          const goal = campaign[4];
          const deadline = campaign[5];
          const amountCollected = campaign[6];
          const campaignDonors = campaign[7]; // donors array is now at index 7
          
          campaignDonors.forEach(donorAddress => {
            if (!allDonors.has(donorAddress)) {
              allDonors.set(donorAddress, {
                address: donorAddress,
                shortAddress: `${donorAddress.slice(0, 6)}...${donorAddress.slice(-4)}`,
                campaigns: 1,
                categories: [category],
                totalDonated: 0,
                campaignDetails: [{
                  id: i,
                  title,
                  category,
                  amountCollected: parseFloat(ethers.utils.formatEther(amountCollected))
                }]
              });
            } else {
              // Update existing donor's campaign count and categories
              const existingDonor = allDonors.get(donorAddress);
              existingDonor.campaigns += 1;
              if (!existingDonor.categories.includes(category)) {
                existingDonor.categories.push(category);
              }
              existingDonor.campaignDetails.push({
                id: i,
                title,
                category,
                amountCollected: parseFloat(ethers.utils.formatEther(amountCollected))
              });
            }
          });
        } catch (err) {
          console.log(`Error fetching campaign ${i}:`, err);
        }
      }

      // Convert Map to array
      const donorDetails = Array.from(allDonors.values());
      setDonors(donorDetails);
    } catch (err) {
      setError('Failed to fetch donors. Please make sure your wallet is connected.');
      console.error('Error fetching donors:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="lux-card p-8 text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-lux-gold mx-auto mb-4"></div>
          <p className="text-xl text-lux-gold">Loading donors...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="lux-card p-8 text-center">
          <p className="text-red-400 text-xl mb-4">{error}</p>
          <button 
            onClick={fetchDonors}
            className="lux-bg-gold hover:bg-yellow-300 px-6 py-3 rounded-xl font-bold shadow-md transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-extrabold lux-gold mb-4 tracking-wide drop-shadow-lg">
            Our Generous Donors
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-6">
            Meet the amazing community members who are making a difference across all categories through blockchain-powered crowdfunding
          </p>
          <button
            onClick={fetchDonors}
            disabled={refreshing}
            className="lux-bg-gold hover:bg-yellow-300 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 rounded-xl font-bold shadow-md transition flex items-center mx-auto space-x-2"
          >
            <span className={refreshing ? 'animate-spin' : ''}>🔄</span>
            <span>{refreshing ? 'Refreshing...' : 'Refresh Data'}</span>
          </button>
        </div>

        {/* Search and Filter */}
        <div className="lux-card p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex-1 max-w-md">
              <label className="block text-sm font-medium text-gray-300 mb-2">Search Donors</label>
              <input
                type="text"
                placeholder="Search by wallet address..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-lux-gold focus:ring-2 focus:ring-lux-gold focus:ring-opacity-50"
              />
            </div>
            <div className="flex items-center space-x-4">
              <label className="block text-sm font-medium text-gray-300">Sort by:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-lux-gold focus:ring-2 focus:ring-lux-gold focus:ring-opacity-50"
              >
                <option value="campaigns">Most Active</option>
                <option value="name">Alphabetical</option>
              </select>
            </div>
          </div>
          <div className="mt-4 text-center">
            <span className="text-sm text-gray-400">
              Showing {filteredDonors.length} of {donors.length} total donors
              {searchTerm && ` for "${searchTerm}"`}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="lux-card p-6 text-center">
            <div className="text-4xl font-bold lux-gold mb-2">{filteredDonors.length}</div>
            <div className="text-gray-300">Total Donors</div>
          </div>
          <div className="lux-card p-6 text-center">
            <div className="text-4xl font-bold lux-gold mb-2">
              {filteredDonors.reduce((sum, donor) => sum + donor.campaigns, 0)}
            </div>
            <div className="text-gray-300">Total Contributions</div>
          </div>
          <div className="lux-card p-6 text-center">
            <div className="text-4xl font-bold lux-gold mb-2">
              {filteredDonors.length > 0 ? Math.round(filteredDonors.reduce((sum, donor) => sum + donor.campaigns, 0) / filteredDonors.length * 10) / 10 : 0}
            </div>
            <div className="text-gray-300">Avg. Campaigns per Donor</div>
          </div>
          <div className="lux-card p-6 text-center">
            <div className="text-4xl font-bold lux-gold mb-2">
              {new Set(filteredDonors.flatMap(donor => donor.categories)).size}
            </div>
            <div className="text-gray-300">Categories Supported</div>
          </div>
        </div>

        {/* Donors Grid */}
        {filteredDonors.length === 0 ? (
          <div className="lux-card p-12 text-center">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-2xl font-bold lux-gold mb-2">
              {donors.length === 0 ? 'No Donors Yet' : 'No Donors Found'}
            </h3>
            <p className="text-gray-300">
              {donors.length === 0 ? 'Be the first to make a difference!' : 'Try adjusting your search criteria.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDonors.map((donor, index) => (
              <div key={donor.address} className="lux-card p-6 hover:scale-105 transition-all duration-300 cursor-pointer">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-lux-gold to-yellow-400 rounded-full flex items-center justify-center text-2xl font-bold text-gray-900">
                    {donor.shortAddress.charAt(0).toUpperCase()}
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-400">Campaigns</div>
                    <div className="text-xl font-bold lux-gold">{donor.campaigns}</div>
                  </div>
                </div>
                
                <div className="mb-4">
                  <div className="text-sm text-gray-400 mb-1">Wallet Address</div>
                  <div className="font-mono text-sm bg-gray-800 p-2 rounded-lg break-all">
                    {donor.address}
                  </div>
                </div>

                {/* Categories Supported */}
                <div className="mb-4">
                  <div className="text-sm text-gray-400 mb-2">Categories Supported</div>
                  <div className="flex flex-wrap gap-2">
                    {donor.categories.map((cat, idx) => (
                      <span key={idx} className="px-2 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-full">
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-400">
                    Donor #{index + 1}
                  </div>
                  <div className="flex space-x-2">
                    {donor.campaigns >= 3 && (
                      <span className="px-2 py-1 bg-lux-gold text-gray-900 text-xs font-bold rounded-full">
                        🏆 VIP
                      </span>
                    )}
                    {donor.campaigns >= 5 && (
                      <span className="px-2 py-1 bg-purple-500 text-white text-xs font-bold rounded-full">
                        💎 Diamond
                      </span>
                    )}
                    {donor.categories.length >= 3 && (
                      <span className="px-2 py-1 bg-green-500 text-white text-xs font-bold rounded-full">
                        🌟 Multi-Category
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-16">
          <div className="lux-card p-8">
            <h3 className="text-2xl font-bold lux-gold mb-4">Join Our Community</h3>
            <p className="text-gray-300 mb-6">
              Every donation makes a difference across all categories. Connect your wallet and start supporting amazing projects today!
            </p>
            <div className="flex justify-center space-x-4">
              <button className="lux-bg-gold hover:bg-yellow-300 px-8 py-3 rounded-xl font-bold shadow-md transition">
                Connect Wallet
              </button>
              <a href="/" className="bg-gray-700 hover:bg-gray-600 px-8 py-3 rounded-xl font-bold shadow-md transition">
                Browse Categories
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Donors;
