import React from "react";
import { Link, useNavigate } from "react-router-dom";

const Navbar = () => {
  const [isLoggedIn, setIsLoggedIn] = React.useState(localStorage.getItem("userLoggedIn"));
  const navigate = useNavigate();

  React.useEffect(() => {
    const onStorage = () => setIsLoggedIn(localStorage.getItem("userLoggedIn"));
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        await window.ethereum.request({ method: "eth_requestAccounts" });
      } catch (error) {
        console.error("Wallet connection failed", error);
      }
    } else {
      alert("Please install MetaMask");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("userLoggedIn");
    setIsLoggedIn(null);
    navigate("/login");
  };

  return (
    <nav className="lux-gradient px-8 py-5 flex justify-between items-center lux-shadow lux-border font-semibold text-lg">
      {/* Left nav links */}
      <div className="space-x-8 flex items-center">
        <span className="text-2xl font-extrabold lux-gold tracking-wide drop-shadow-lg">Chainraise</span>
        <Link to="/" className="text-white hover:lux-gold transition">Home</Link>
        <Link to="/create" className="text-white hover:lux-gold transition">Create Campaign</Link>
      </div>

      {/* Right side: wallet + login */}
      <div className="flex items-center space-x-4">
        <button
          onClick={connectWallet}
          className="lux-bg-gold hover:bg-yellow-300 px-5 py-2 rounded-xl font-bold shadow-md transition"
        >
          Connect Wallet
        </button>

        {isLoggedIn ? (
          <>
            <span className="text-green-400 text-sm hidden sm:inline">
              {isLoggedIn}
            </span>
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-xl text-white text-sm font-bold shadow-md transition"
            >
              Logout
            </button>
          </>
        ) : (
          <Link
            to="/login"
            className="bg-gray-900 hover:lux-bg-gold px-5 py-2 rounded-xl text-white font-bold shadow-md transition"
          >
            Login
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
