import React from "react";
import { Link } from "react-router-dom";

const CategoryCard = ({ category, icon, description, gradient, campaignCount = 0, image = null }) => {
  const getCategoryUrl = (cat) => {
    return cat.toLowerCase().replace(/\s+/g, '-');
  };

  return (
    <Link to={`/category/${getCategoryUrl(category)}`}>
      <div className="group relative overflow-hidden rounded-3xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2">
        {/* Background with subtle gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800"></div>
        
        {/* Card Container */}
        <div className="relative z-10 theme-bg-card backdrop-blur-md theme-border-secondary border p-8 h-full shadow-lg hover:shadow-xl transition-all duration-300">
          {/* Category Image (if provided) */}
          {image && (
            <div className="relative h-64 overflow-hidden rounded-2xl mb-6">
              <img
                src={image}
                alt={`${category} category`}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
              
              {/* Campaign Count Badge */}
              <div className="absolute top-3 right-3">
                <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                  {campaignCount} {campaignCount === 1 ? 'Campaign' : 'Campaigns'}
                </span>
              </div>
            </div>
          )}
          
          {/* Title */}
          <h3 className="text-2xl font-bold theme-text-primary mb-4 text-center group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300">
            {category}
          </h3>
          
          {/* Description */}
          <p className="theme-text-secondary text-center mb-6 leading-relaxed text-sm">
            {description}
          </p>
          
          {/* Call to Action */}
          <div className="text-center">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-3 rounded-full font-semibold text-sm group-hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-blue-500/25">
              <span>
                {campaignCount > 0 ? `View ${campaignCount} Campaign${campaignCount !== 1 ? 's' : ''}` : 'Explore Category'}
              </span>
              <span className="group-hover:translate-x-1 transition-transform duration-300">→</span>
            </div>
          </div>
          
          {/* Hover Glow Effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-400/0 to-blue-600/0 group-hover:from-blue-400/5 group-hover:to-blue-600/5 rounded-3xl transition-all duration-500"></div>
        </div>
        
        {/* Border Glow on Hover */}
        <div className="absolute inset-0 rounded-3xl border-2 border-transparent group-hover:border-blue-400/30 transition-all duration-300"></div>
      </div>
    </Link>
  );
};

export default CategoryCard;
