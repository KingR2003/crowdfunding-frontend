import React, { useState } from "react";

const botAvatar = "https://ui-avatars.com/api/?name=Bot&background=ffd700&color=2d1846&rounded=true";
const userAvatar = "https://ui-avatars.com/api/?name=You&background=6d28d9&color=fff&rounded=true";

const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hi! Ask me about crowdfunding or crypto rates." },
  ]);
  const [input, setInput] = useState("");

  const toggleChat = () => setOpen(!open);

  const handleUserInput = async () => {
    if (!input.trim()) return;

    const userMessage = { from: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);

    const botResponse = await getBotResponse(input);
    setMessages((prev) => [...prev, { from: "bot", text: botResponse }]);
    setInput("");
  };

  const getBotResponse = async (msg) => {
    const lower = msg.toLowerCase();
    if (lower.includes("crowdfunding")) {
      return "Crowdfunding is a way of raising money by asking a large number of people to contribute small amounts.";
    }
    if (lower.includes("ethereum")) {
      return "Ethereum is a blockchain platform that supports smart contracts and decentralized apps (dApps).";
    }
    if (lower.includes("bitcoin") || lower.includes("btc")) {
      const price = await fetchGeminiPrice("btcusd");
      return `🪙 Bitcoin (BTC): $${price}`;
    }
    if (lower.includes("eth")) {
      const price = await fetchGeminiPrice("ethusd");
      return `🪙 Ethereum (ETH): $${price}`;
    }
    return "I'm still learning! Try asking about crowdfunding, ETH, or BTC price.";
  };

  const fetchGeminiPrice = async (symbol) => {
    try {
      const res = await fetch(`https://api.gemini.com/v1/pubticker/${symbol}`);
      const data = await res.json();
      return data.last;
    } catch (err) {
      console.error("Failed to fetch price", err);
      return "N/A";
    }
  };

  return (
    <div>
      {/* Toggle Button */}
      <button
        className="fixed bottom-4 right-4 bg-gradient-to-r from-yellow-400 via-purple-700 to-indigo-900 text-white px-6 py-3 rounded-full shadow-lg z-50 lux-shadow lux-border font-bold text-lg transition-transform duration-300 hover:scale-105"
        onClick={toggleChat}
        style={{ boxShadow: open ? '0 0 0 4px #ffd70055' : undefined }}
      >
        💬 Chat
      </button>

      {/* Chatbox */}
      {open && (
        <div className="fixed bottom-24 right-4 w-96 lux-gradient text-white p-6 rounded-2xl lux-shadow lux-border z-50 animate-fade-in flex flex-col" style={{ minHeight: 420 }}>
          <div className="h-72 overflow-y-auto mb-4 flex flex-col gap-3 pr-2">
            {messages.map((msg, i) => (
              <div key={i} className={`flex items-end gap-2 ${msg.from === "user" ? "justify-end" : "justify-start"}`}>
                {msg.from === "bot" && <img src={botAvatar} alt="Bot" className="w-8 h-8 rounded-full border-2 border-yellow-400" />}
                <div className={`px-4 py-2 rounded-2xl max-w-[70%] text-base font-medium shadow-md ${msg.from === "user" ? "bg-purple-700 text-white lux-border" : "bg-yellow-400 text-purple-900 lux-border"}`}>
                  {msg.text}
                </div>
                {msg.from === "user" && <img src={userAvatar} alt="You" className="w-8 h-8 rounded-full border-2 border-purple-700" />}
              </div>
            ))}
          </div>
          <div className="flex gap-2 mt-auto">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleUserInput()}
              className="flex-1 px-4 py-3 rounded-xl bg-gray-900 border-2 border-purple-700 text-white focus:outline-none focus:ring-2 focus:ring-yellow-400 transition"
              placeholder="Type a question..."
            />
            <button onClick={handleUserInput} className="bg-yellow-400 text-purple-900 px-5 py-3 rounded-xl font-bold shadow-md hover:bg-yellow-300 transition">
              ➤
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
