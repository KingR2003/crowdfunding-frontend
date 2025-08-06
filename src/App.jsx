import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import CreateCampaign from "./pages/CreateCampaign";
import Navbar from "./components/Navbar";
import Chatbot from "./components/Chatbot"; // ✅ Import Chatbot
import Login from "./pages/Login";


const App = () => {
  return (
    <Router>
      <div className="bg-gray-900 min-h-screen text-white font-sans">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/create" element={<CreateCampaign />} />
          <Route path="/login" element={<Login />} />
        </Routes>

        <Chatbot /> {/* ✅ This renders the floating chatbot */}
      </div>
    </Router>
  );
};

export default App;
