import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Simulate loading time for smooth entrance
    const timer = setTimeout(() => {
      setIsLoaded(true);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const handleEnter = () => {
    // Add exit animation before navigation
    setIsLoaded(false);
    setTimeout(() => {
      navigate('/home');
    }, 300);
  };

  return (
    <div className="min-h-screen theme-bg-primary relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        {/* Floating Orbs */}
        <div className="absolute top-20 left-20 w-32 h-32 bg-blue-400/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-40 right-32 w-24 h-24 bg-blue-400/20 rounded-full blur-2xl animate-pulse delay-1000"></div>
        <div className="absolute bottom-32 left-32 w-28 h-28 bg-blue-400/20 rounded-full blur-3xl animate-pulse delay-2000"></div>
        <div className="absolute bottom-20 right-20 w-20 h-20 bg-blue-400/20 rounded-full blur-2xl animate-pulse delay-3000"></div>
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(59,130,246,0.15) 1px, transparent 0)`,
            backgroundSize: '50px 50px'
          }}></div>
        </div>
      </div>

      {/* Main Content */}
      <div className={`relative z-10 flex flex-col items-center justify-center min-h-screen px-4 text-center transition-all duration-500 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        {/* Hero Section */}
        <div className="max-w-4xl mx-auto mb-16">
          <h1 className="text-6xl md:text-8xl font-extrabold mb-8 bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 bg-clip-text text-transparent drop-shadow-2xl animate-fade-in">
            Chainraise
          </h1>
          <p className="text-xl md:text-2xl theme-text-secondary mb-8 max-w-3xl mx-auto leading-relaxed animate-fade-in" style={{ animationDelay: '0.2s' }}>
            Revolutionizing crowdfunding through blockchain technology. 
            Transparent, secure, and decentralized fundraising for a better future.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in" style={{ animationDelay: '0.4s' }}>
            <button
              onClick={handleEnter}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              className="px-8 py-4 bg-gradient-to-r from-blue-400 to-blue-600 hover:from-blue-300 hover:to-blue-500 text-white font-bold text-lg rounded-full shadow-2xl hover:shadow-blue-500/25 transition-all duration-300 transform hover:scale-105 animate-bounce"
            >
              Enter the Future of Crowdfunding
            </button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto animate-fade-in" style={{ animationDelay: '0.6s' }}>
          {/* Feature 1 */}
          <div className="theme-bg-card backdrop-blur-md theme-border-secondary border rounded-2xl p-6 hover:scale-105 transition-all duration-300">
            <div className="text-4xl mb-4">🔗</div>
            <h3 className="text-xl font-bold theme-text-primary mb-3">Blockchain Powered</h3>
            <p className="theme-text-secondary">Transparent and immutable fundraising with smart contracts ensuring trust and security.</p>
          </div>

          {/* Feature 2 */}
          <div className="theme-bg-card backdrop-blur-md theme-border-secondary border rounded-2xl p-6 hover:scale-105 transition-all duration-300">
            <div className="text-4xl mb-4">🌍</div>
            <h3 className="text-xl font-bold theme-text-primary mb-3">Global Access</h3>
            <p className="theme-text-secondary">Connect with donors and projects worldwide, breaking down geographical barriers.</p>
          </div>

          {/* Feature 3 */}
          <div className="theme-bg-card backdrop-blur-md theme-border-secondary border rounded-2xl p-6 hover:scale-105 transition-all duration-300">
            <div className="text-4xl mb-4">⚡</div>
            <h3 className="text-xl font-bold theme-text-primary mb-3">Instant Transactions</h3>
            <p className="theme-text-secondary">Fast and secure payments with cryptocurrency, eliminating traditional banking delays.</p>
          </div>

          {/* Feature 4 */}
          <div className="theme-bg-card backdrop-blur-md theme-border-secondary border rounded-2xl p-6 hover:scale-105 transition-all duration-300">
            <div className="text-4xl mb-4">🛡️</div>
            <h3 className="text-xl font-bold theme-text-primary mb-3">Smart Contracts</h3>
            <p className="theme-text-secondary">Automated execution of campaign terms, ensuring transparency and accountability.</p>
          </div>

          {/* Feature 5 */}
          <div className="theme-bg-card backdrop-blur-md theme-border-secondary border rounded-2xl p-6 hover:scale-105 transition-all duration-300">
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-xl font-bold theme-text-primary mb-3">Real-time Tracking</h3>
            <p className="theme-text-secondary">Monitor campaign progress and fund allocation in real-time on the blockchain.</p>
          </div>

          {/* Feature 6 */}
          <div className="theme-bg-card backdrop-blur-md theme-border-secondary border rounded-2xl p-6 hover:scale-105 transition-all duration-300">
            <div className="text-4xl mb-4">🎯</div>
            <h3 className="text-xl font-bold theme-text-primary mb-3">Multiple Categories</h3>
            <p className="theme-text-secondary">Support causes in healthcare, education, startups, and more with specialized campaigns.</p>
          </div>
        </div>

        {/* Call to Action */}
        <div className="mt-16 text-center animate-fade-in" style={{ animationDelay: '0.8s' }}>
          <p className="text-lg theme-text-secondary mb-6">
            Ready to be part of the future?
          </p>
          <button
            onClick={handleEnter}
            className="px-6 py-3 theme-bg-secondary hover:theme-bg-tertiary theme-border-secondary border rounded-full theme-text-primary font-semibold transition-all duration-300 hover:scale-105"
          >
            Get Started Now →
          </button>
        </div>
      </div>

      {/* Floating Particles */}
      {[...Array(20)].map((_, i) => (
        <div
          key={i}
          className="absolute w-1 h-1 bg-blue-400/20 rounded-full animate-float"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 3}s`,
            animationDuration: `${3 + Math.random() * 4}s`
          }}
        ></div>
      ))}
    </div>
  );
};

export default LandingPage;
