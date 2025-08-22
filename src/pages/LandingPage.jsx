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
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        {/* Floating Orbs */}
        <div className="absolute top-20 left-20 w-32 h-32 bg-yellow-400/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-40 right-32 w-24 h-24 bg-blue-400/20 rounded-full blur-2xl animate-pulse delay-1000"></div>
        <div className="absolute bottom-32 left-32 w-28 h-28 bg-green-400/20 rounded-full blur-3xl animate-pulse delay-2000"></div>
        <div className="absolute bottom-20 right-20 w-20 h-20 bg-purple-400/20 rounded-full blur-2xl animate-pulse delay-3000"></div>
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)`,
            backgroundSize: '50px 50px'
          }}></div>
        </div>
      </div>

      {/* Main Content */}
      <div className={`relative z-10 min-h-screen flex flex-col items-center justify-center px-4 transition-all duration-700 ${
        isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
      }`}>
        
        {/* Logo/Icon */}
        <div className="mb-8 animate-bounce">
          <div className="w-32 h-32 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-2xl">
            <span className="text-6xl">💎</span>
          </div>
        </div>

        {/* Main Title */}
        <h1 className="text-6xl md:text-8xl font-black text-center mb-6 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 bg-clip-text text-transparent drop-shadow-2xl">
          CHAINRAISE
        </h1>

        {/* Subtitle */}
        <p className="text-xl md:text-2xl text-white/80 text-center mb-12 max-w-3xl leading-relaxed">
          The future of decentralized crowdfunding is here. 
          <span className="text-yellow-400 font-semibold"> Support causes that matter</span> with the power of blockchain technology.
        </p>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 max-w-4xl">
          <div className="text-center p-6 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-300">
            <div className="text-4xl mb-3">🌍</div>
            <h3 className="text-lg font-semibold text-white mb-2">Global Impact</h3>
            <p className="text-white/70 text-sm">Support causes worldwide with transparent blockchain transactions</p>
          </div>
          
          <div className="text-center p-6 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-300">
            <div className="text-4xl mb-3">🔒</div>
            <h3 className="text-lg font-semibold text-white mb-2">Secure & Transparent</h3>
            <p className="text-white/70 text-sm">Every donation is recorded on the blockchain for complete transparency</p>
          </div>
          
          <div className="text-center p-6 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-300">
            <div className="text-4xl mb-3">⚡</div>
            <h3 className="text-lg font-semibold text-white mb-2">Instant & Efficient</h3>
            <p className="text-white/70 text-sm">Fast transactions with minimal fees using Ethereum technology</p>
          </div>
        </div>

        {/* Enter Button */}
        <div className="relative">
          <button
            onClick={handleEnter}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="group relative px-12 py-6 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full text-2xl font-bold text-gray-900 shadow-2xl hover:shadow-yellow-500/50 transition-all duration-300 transform hover:scale-110"
          >
            <span className="relative z-10 flex items-center gap-3">
              <span>Enter Chainraise</span>
              <span className={`transition-transform duration-300 ${isHovered ? 'translate-x-2' : ''}`}>
                →
              </span>
            </span>
            
            {/* Button Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full blur-xl opacity-75 group-hover:opacity-100 transition-opacity duration-300"></div>
          </button>
        </div>

        {/* Bottom Text */}
        <div className="mt-16 text-center">
          <p className="text-white/50 text-sm mb-4">
            Powered by Ethereum • Built for the Future
          </p>
          <div className="flex items-center justify-center gap-6 text-white/40 text-xs">
            <span>🔗 Smart Contracts</span>
            <span>🌐 Web3 Ready</span>
            <span>📱 Mobile Friendly</span>
          </div>
        </div>
      </div>

      {/* Floating Particles */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-yellow-400/30 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${3 + Math.random() * 4}s`
            }}
          ></div>
        ))}
      </div>
    </div>
  );
};

export default LandingPage;
