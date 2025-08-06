import React from "react";

function CampaignCard({ campaign }) {
  return (
    <div className="bg-gray-900 text-white p-5 rounded-lg shadow hover:shadow-xl transition">
      <h3 className="text-xl font-bold mb-2 text-purple-400">{campaign.title}</h3>
      <p className="mb-2">{campaign.description}</p>
      <p><strong>Goal:</strong> {Number(campaign.goal)} ETH</p>
      <p><strong>Deadline:</strong> {new Date(Number(campaign.deadline) * 1000).toLocaleDateString()}</p>
      {/* You can add a "Donate" button here later */}
    </div>
  );
}

export default CampaignCard;
