import React, { useEffect, useState } from "react";
import { getCampaign } from "../blockchain/blockchain";
import CampaignCard from "./CampaignCard";

function CampaignList() {
  const [campaigns, setCampaigns] = useState([]);

  useEffect(() => {
    const fetchCampaigns = async () => {
      const fetched = [];
      for (let i = 0; i < 5; i++) {
        try {
          const data = await getCampaign(i);
          if (data.title) {
            fetched.push({ id: i, ...data });
          }
        } catch (e) {
          break;
        }
      }
      setCampaigns(fetched);
    };

    fetchCampaigns();
  }, []);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-10 max-w-5xl mx-auto">
      {campaigns.map((c) => (
        <CampaignCard key={c.id} campaign={c} />
      ))}
    </div>
  );
}

export default CampaignList;
