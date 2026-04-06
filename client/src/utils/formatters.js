import { ethers } from "ethers";

export function shortenAddress(address) {
  if (!address) {
    return "Not connected";
  }

  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function shortenHash(value) {
  if (!value) {
    return "Not available";
  }

  if (value.length <= 20) {
    return value;
  }

  return `${value.slice(0, 12)}...${value.slice(-6)}`;
}

export function formatEth(value) {
  const normalized = typeof value === "bigint" ? value : BigInt(value || 0);
  return `${Number(ethers.formatEther(normalized)).toFixed(4)} ETH`;
}

export function formatTimestamp(value) {
  if (!value || Number(value) === 0) {
    return "Not yet";
  }

  return new Date(Number(value) * 1000).toLocaleString();
}

export function getStateLabel(settled) {
  return settled ? "Viral Settled" : "Open";
}

export function getEarlynessBadge(position) {
  if (!position) {
    return "Waiting to support";
  }
  if (position === 1) {
    return "First Finder";
  }
  if (position <= 5) {
    return "Top 5 Early";
  }
  if (position <= 10) {
    return "Top 10 Early";
  }
  if (position === 20) {
    return "Final Early Slot";
  }
  return `Early Supporter #${position}`;
}

export function buildPayoutPreview(content) {
  const supporterCount = BigInt(content.supporterCount || 0);
  if (supporterCount === 0n) {
    return {
      baseShare: 0n,
      remainder: 0n
    };
  }

  const totalPool = BigInt(content.totalPool || 0);
  return {
    baseShare: totalPool / supporterCount,
    remainder: totalPool % supporterCount
  };
}

