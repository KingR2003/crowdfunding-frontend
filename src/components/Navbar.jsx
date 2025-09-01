import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useWallet } from "../context/WalletContext";
import { useUser } from "../context/UserContext";
import ThemeToggle from "./ThemeToggle";

const Navbar = () => {
  const [showWalletDetails, setShowWalletDetails] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const navigate = useNavigate();
  const { account, balance, network, chainId, isConnected, connectionTime, walletType, error, connectWallet, disconnectWallet } = useWallet();
  const { user, isLoggedIn, logout } = useUser();
  const walletDropdownRef = useRef(null);

  // Click outside handler for wallet dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (walletDropdownRef.current && !walletDropdownRef.current.contains(event.target)) {
        setShowWalletDetails(false);
      }
    };

    if (showWalletDetails) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showWalletDetails]);

  const handleWalletConnect = async () => {
    setIsConnecting(true);
    try {
      await connectWallet();
    } catch (error) {
      console.error("Failed to connect wallet:", error);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const formatAddress = (address) => {
    if (!address) return "";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <nav className="relative z-50 px-8 py-5 flex justify-between items-center font-semibold text-lg">
      {/* Backdrop Blur Container */}
      <div className="absolute inset-0 theme-bg-card backdrop-blur-md border-b theme-border-secondary rounded-b-3xl"></div>
      
      {/* Content */}
      <div className="relative z-10 flex justify-between items-center w-full">
        {/* Left nav links */}
        <div className="space-x-8 flex items-center">
          <Link to="/" className="text-3xl font-extrabold bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 bg-clip-text text-transparent tracking-wide drop-shadow-lg hover:scale-105 transition-transform duration-300">
            Chainraise
          </Link>
          <Link to="/home" className="theme-text-primary hover:text-blue-400 transition-colors duration-300 font-medium">Home</Link>
          <Link to="/create" className="theme-text-primary hover:text-blue-400 transition-colors duration-300 font-medium">Create Campaign</Link>
          <Link to="/donors" className="theme-text-primary hover:text-blue-400 transition-colors duration-300 font-medium">Donors</Link>
          <Link to="/faq" className="theme-text-primary hover:text-blue-400 transition-colors duration-300 font-medium">FAQ</Link>
          <Link to="/news" className="theme-text-primary hover:text-blue-400 transition-colors duration-300 font-medium relative">
            News
            <span className="absolute -top-2 -right-2 w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
          </Link>
        </div>

        {/* Right side: theme toggle + wallet + login */}
        <div className="flex items-center space-x-4">
          {/* Theme Toggle */}
          <ThemeToggle size="md" />

          {!isConnected ? (
            <div className="flex flex-col items-end space-y-2">
              <button
                onClick={handleWalletConnect}
                disabled={isConnecting}
                className={`px-6 py-3 rounded-full font-bold shadow-xl transition-all duration-300 transform hover:scale-105 ${
                  isConnecting
                    ? 'bg-gray-500 cursor-not-allowed text-white'
                    : 'bg-gradient-to-r from-blue-400 to-blue-600 hover:from-blue-300 hover:to-blue-500 hover:shadow-blue-500/25 text-white'
                }`}
              >
                {isConnecting ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Connecting...</span>
                  </div>
                ) : (
                  'Connect Wallet'
                )}
              </button>
              {error && (
                <div className="text-red-400 text-xs max-w-xs text-right bg-red-500/10 px-2 py-1 rounded">
                  {error}
                </div>
              )}
            </div>
          ) : (
            <div className="relative" ref={walletDropdownRef}>
              <button
                onClick={() => setShowWalletDetails(!showWalletDetails)}
                className="bg-gradient-to-r from-green-400 to-blue-500 hover:from-green-300 hover:to-blue-400 px-6 py-3 rounded-full font-bold shadow-xl hover:shadow-green-500/25 transition-all duration-300 transform hover:scale-105 text-white flex items-center space-x-2"
              >
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>{formatAddress(account)}</span>
                <div className="text-xs text-green-200 ml-1">● Connected</div>
                <svg className={`w-4 h-4 ml-1 transition-transform duration-300 ${showWalletDetails ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Wallet Details Dropdown */}
              <div className={`absolute right-0 mt-2 w-80 theme-bg-card backdrop-blur-md theme-border-secondary border rounded-xl shadow-2xl z-50 transition-all duration-300 transform origin-top-right ${
                showWalletDetails 
                  ? 'opacity-100 scale-100 translate-y-0' 
                  : 'opacity-0 scale-95 translate-y-2 pointer-events-none'
              }`}>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold theme-text-primary">Wallet Details</h3>
                    <button
                      onClick={() => setShowWalletDetails(false)}
                      className="text-gray-400 hover:text-blue-400 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="theme-bg-secondary rounded-lg p-4">
                      <div className="text-sm theme-text-muted mb-1">Address</div>
                      <div className="theme-text-primary font-mono text-sm break-all">{account}</div>
                    </div>
                    
                    <div className="theme-bg-secondary rounded-lg p-4">
                      <div className="text-sm theme-text-muted mb-1">Balance</div>
                      <div className="text-green-400 font-bold text-lg">
                        {balance ? `${parseFloat(balance).toFixed(4)} ETH` : "Loading..."}
                      </div>
                    </div>
                    
                    <div className="theme-bg-secondary rounded-lg p-4">
                      <div className="text-sm theme-text-muted mb-1">Network</div>
                      <div className="text-blue-400 font-medium">{network || "Loading..."}</div>
                    </div>
                    
                    <div className="theme-bg-secondary rounded-lg p-4">
                      <div className="text-sm theme-text-muted mb-1">Chain ID</div>
                      <div className="text-purple-400 font-medium">{chainId || "Loading..."}</div>
                    </div>
                    
                    <div className="theme-bg-secondary rounded-lg p-4">
                      <div className="text-sm theme-text-muted mb-1">Wallet Type</div>
                      <div className="text-yellow-400 font-medium">{walletType || "Loading..."}</div>
                    </div>
                    
                    <div className="theme-bg-secondary rounded-lg p-4">
                      <div className="text-sm theme-text-muted mb-1">Connected Since</div>
                      <div className="text-cyan-400 font-medium">{connectionTime || "Loading..."}</div>
                    </div>
                  </div>
                  
                  <div className="mt-6 pt-4 border-t theme-border-tertiary">
                    <button
                      onClick={disconnectWallet}
                      className="w-full bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 px-4 py-3 rounded-lg text-red-400 font-bold transition-all duration-300 hover:scale-105"
                    >
                      Disconnect Wallet
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {isLoggedIn ? (
            <>
              <Link
                to="/profile"
                className="theme-bg-secondary hover:theme-bg-tertiary theme-border-secondary border px-6 py-3 rounded-full theme-text-primary font-bold shadow-lg transition-all duration-300 hover:scale-105"
              >
                Profile
              </Link>
              <span className="text-green-400 text-sm hidden sm:inline font-medium">
                {user?.name || user?.email}
              </span>
              <button
                onClick={handleLogout}
                className="bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 px-4 py-3 rounded-full text-red-400 text-sm font-bold shadow-lg transition-all duration-300 hover:scale-105"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="theme-bg-secondary hover:theme-bg-tertiary theme-border-secondary border px-6 py-3 rounded-full theme-text-primary font-bold shadow-lg transition-all duration-300 hover:scale-105"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
