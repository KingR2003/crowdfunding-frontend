import React, { createContext, useContext, useEffect, useState } from "react";
import { ethers } from "ethers";

const WalletContext = createContext();

export const WalletProvider = ({ children }) => {
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState(null);
  const [network, setNetwork] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionTime, setConnectionTime] = useState(null);
  const [walletType, setWalletType] = useState(null);

  const getWalletDetails = async (accountAddress) => {
    if (!accountAddress || !window.ethereum) return;
    
    try {
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      
      // Get balance
      const balanceWei = await provider.getBalance(accountAddress);
      const balanceEth = ethers.utils.formatEther(balanceWei);
      setBalance(balanceEth);
      
      // Get network details
      const network = await provider.getNetwork();
      setNetwork(network.name);
      setChainId(network.chainId);
      
      // Set connection time
      setConnectionTime(new Date().toLocaleTimeString());
      
      // Detect wallet type
      if (window.ethereum.isMetaMask) {
        setWalletType("MetaMask");
      } else if (window.ethereum.isWalletConnect) {
        setWalletType("WalletConnect");
      } else {
        setWalletType("Unknown");
      }
      
      setIsConnected(true);
    } catch (error) {
      console.error("Error getting wallet details:", error);
    }
  };

  const connectWallet = async () => {
    if (!window.ethereum) return alert("Please install MetaMask");
    
    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      const accountAddress = accounts[0];
      setAccount(accountAddress);
      await getWalletDetails(accountAddress);
    } catch (error) {
      console.error("Wallet connection failed:", error);
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
    setBalance(null);
    setNetwork(null);
    setChainId(null);
    setIsConnected(false);
    setConnectionTime(null);
    setWalletType(null);
  };

  useEffect(() => {
    if (window.ethereum) {
      // Check if already connected
      window.ethereum.request({ method: "eth_accounts" }).then((accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          getWalletDetails(accounts[0]);
        }
      });

      // Listen for account changes
      window.ethereum.on("accountsChanged", (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          getWalletDetails(accounts[0]);
        } else {
          disconnectWallet();
        }
      });

      // Listen for chain changes
      window.ethereum.on("chainChanged", () => {
        if (account) {
          getWalletDetails(account);
        }
      });
    }
  }, [account]);

  return (
    <WalletContext.Provider value={{ 
      account, 
      balance, 
      network, 
      chainId, 
      isConnected, 
      connectionTime,
      walletType,
      connectWallet, 
      disconnectWallet 
    }}>
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => useContext(WalletContext);
