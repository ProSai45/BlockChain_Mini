import { ethers } from "ethers";
import { useEffect, useState } from "react";
import {
  EXPECTED_CHAIN_ID,
  EXPECTED_CHAIN_ID_HEX,
  EXPECTED_NETWORK_NAME,
  EXPECTED_RPC_URL
} from "../utils/contractConfig";

export function useWallet() {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [account, setAccount] = useState("");
  const [chainId, setChainId] = useState(null);
  const [walletReady, setWalletReady] = useState(false);

  useEffect(() => {
    if (!window.ethereum) {
      setWalletReady(true);
      return undefined;
    }

    const browserProvider = new ethers.BrowserProvider(window.ethereum, "any");
    setProvider(browserProvider);

    const hydrateWallet = async () => {
      const network = await browserProvider.getNetwork();
      setChainId(Number(network.chainId));

      const accounts = await window.ethereum.request({ method: "eth_accounts" });
      if (accounts[0]) {
        setAccount(ethers.getAddress(accounts[0]));
        setSigner(await browserProvider.getSigner());
      } else {
        setAccount("");
        setSigner(null);
      }
      setWalletReady(true);
    };

    hydrateWallet().catch(() => {
      setWalletReady(true);
    });

    const handleAccountsChanged = async (accounts) => {
      if (accounts[0]) {
        setAccount(ethers.getAddress(accounts[0]));
        setSigner(await browserProvider.getSigner());
      } else {
        setAccount("");
        setSigner(null);
      }
    };

    const handleChainChanged = async () => {
      const nextProvider = new ethers.BrowserProvider(window.ethereum, "any");
      setProvider(nextProvider);
      const network = await nextProvider.getNetwork();
      setChainId(Number(network.chainId));
      const accounts = await window.ethereum.request({ method: "eth_accounts" });
      if (accounts[0]) {
        setAccount(ethers.getAddress(accounts[0]));
        setSigner(await nextProvider.getSigner());
      } else {
        setAccount("");
        setSigner(null);
      }
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, []);

  const connectWallet = async () => {
    if (!window.ethereum) {
      throw new Error("MetaMask is not installed.");
    }

    const browserProvider = provider || new ethers.BrowserProvider(window.ethereum, "any");
    setProvider(browserProvider);

    const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
    const network = await browserProvider.getNetwork();
    setChainId(Number(network.chainId));
    setAccount(ethers.getAddress(accounts[0]));
    setSigner(await browserProvider.getSigner());
  };

  const switchToGanache = async () => {
    if (!window.ethereum) {
      throw new Error("MetaMask is not installed.");
    }

    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: EXPECTED_CHAIN_ID_HEX }]
      });
    } catch (error) {
      if (error?.code === 4902) {
        throw new Error(
          `Add ${EXPECTED_NETWORK_NAME} manually with RPC ${EXPECTED_RPC_URL} and chain ID ${EXPECTED_CHAIN_ID}.`
        );
      }
      throw error;
    }
  };

  return {
    provider,
    signer,
    account,
    chainId,
    walletReady,
    hasMetaMask: Boolean(window.ethereum),
    isConnected: Boolean(account),
    isCorrectNetwork: chainId === EXPECTED_CHAIN_ID,
    connectWallet,
    switchToGanache
  };
}

