import React from "react";
import { Link } from "react-router-dom";

const CategoryCard = ({ category, icon, description, gradient, campaignCount = 0, image = null }) => {
  const getCategoryUrl = (cat) => {
    return cat.toLowerCase().replace(/\s+/g, '-');
  };

  return (
    <Link to={`/category/${getCategoryUrl(category)}`}>
      <div className="group relative overflow-hidden rounded-3xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2">
        {/* Background Gradient */}
        <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-80`}></div>
        
        {/* Backdrop Blur Container */}
        <div className="relative z-10 bg-white/10 backdrop-blur-md border border-white/20 p-8 h-full">
          {/* Category Image (if provided) */}
          {image && (
            <div className="relative h-64 overflow-hidden rounded-2xl mb-6">
              <img
                src={image}
                alt={`${category} category`}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/20"></div>
            </div>
          )}
          
          {/* Icon - only show if icon exists */}
          {icon && (
            <div className="text-6xl mb-6 text-center group-hover:scale-110 transition-transform duration-300">
              {icon}
            </div>
          )}
          
          {/* Title */}
          <h3 className="text-2xl font-bold text-white mb-4 text-center group-hover:text-yellow-200 transition-colors duration-300">
            {category}
          </h3>
          
          {/* Description */}
          <p className="text-white/90 text-center mb-6 leading-relaxed group-hover:text-white transition-colors duration-300">
            {description}
          </p>
          
          {/* Campaign Count & CTA */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-white/70 bg-white/20 px-3 py-1 rounded-full font-medium backdrop-blur-sm">
              {campaignCount} campaign{campaignCount !== 1 ? 's' : ''}
            </span>
            <span className="text-2xl group-hover:translate-x-2 transition-transform duration-300">
              →
            </span>
          </div>
          
          {/* Call to Action */}
          <div className="text-center">
            <span className="inline-block bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-full font-medium text-sm group-hover:bg-white/30 group-hover:scale-105 transition-all duration-300">
              {campaignCount > 0 ? `View ${campaignCount} Campaign${campaignCount !== 1 ? 's' : ''}` : 'Explore Category'}
            </span>
          </div>
        </div>
        
        {/* Hover Glow Effect */}
        <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-500`}></div>
      </div>
    </Link>
  );
};

export default CategoryCard;
