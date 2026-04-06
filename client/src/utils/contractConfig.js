export const EXPECTED_CHAIN_ID = 1337;
export const EXPECTED_CHAIN_ID_HEX = "0x539";
export const EXPECTED_NETWORK_NAME = "Ganache Local";
export const EXPECTED_RPC_URL = "http://127.0.0.1:8545";
export const SUPPORT_AMOUNT_ETH = "0.01";
export const MAX_SUPPORTERS = 20;

export function getContractAddress(contractArtifact) {
  if (!contractArtifact?.networks) {
    return null;
  }

  const directMatch = contractArtifact.networks[String(EXPECTED_CHAIN_ID)]?.address;
  if (directMatch) {
    return directMatch;
  }

  const firstNetwork = Object.values(contractArtifact.networks)[0];
  return firstNetwork?.address ?? null;
}

