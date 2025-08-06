import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [step, setStep] = useState(1);
  const [input, setInput] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleInput = (e) => setInput(e.target.value);
  const handleOtp = (e) => setOtp(e.target.value);

  const handleSendOtp = (e) => {
    e.preventDefault();
    if (!input) {
      setError("Please enter your phone or email.");
      return;
    }
    setError("");
    setStep(2);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (!otp) {
      setError("Please enter the OTP.");
      return;
    }
    // Accept any OTP as valid
    localStorage.setItem("userLoggedIn", input);
    setError("");
    navigate("/");
  };

  return (
    <div className="max-w-md mx-auto mt-32 p-10 lux-card lux-shadow lux-border text-white">
      <h2 className="text-3xl font-extrabold mb-8 lux-gold drop-shadow-lg">🔐 Login</h2>
      {step === 1 && (
        <form onSubmit={handleSendOtp} className="space-y-6">
          <input
            type="text"
            placeholder="Phone or Email"
            className="w-full p-4 rounded-xl bg-gray-900 border-2 border-purple-700 placeholder-gray-400 text-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition"
            value={input}
            onChange={handleInput}
            required
          />
          <button
            type="submit"
            className="w-full lux-bg-gold hover:bg-yellow-300 text-purple-900 font-extrabold py-4 px-4 rounded-xl shadow-lg text-xl transition"
          >
            Send OTP
          </button>
        </form>
      )}
      {step === 2 && (
        <form onSubmit={handleLogin} className="space-y-6">
          <input
            type="text"
            placeholder="Enter OTP (any 4-6 digits)"
            className="w-full p-4 rounded-xl bg-gray-900 border-2 border-purple-700 placeholder-gray-400 text-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition"
            value={otp}
            onChange={handleOtp}
            required
          />
          <button
            type="submit"
            className="w-full lux-bg-gold hover:bg-yellow-300 text-purple-900 font-extrabold py-4 px-4 rounded-xl shadow-lg text-xl transition"
          >
            Login
          </button>
        </form>
      )}
      {error && <div className="text-red-400 mt-4">{error}</div>}
    </div>
  );
};

export default Login; 