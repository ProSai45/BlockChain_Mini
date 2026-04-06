import { shortenAddress } from "../utils/formatters";

export default function WalletConnector({
  wallet,
  contractAddress,
  onConnect,
  isConnecting
}) {
  return (
    <section className="panel wallet-panel">
      <div>
        <p className="panel-label">Wallet</p>
        <h2>Connection status</h2>
      </div>
      <div className="wallet-grid">
        <div>
          <span className="muted-label">MetaMask</span>
          <p>{wallet.hasMetaMask ? "Detected" : "Not installed"}</p>
        </div>
        <div>
          <span className="muted-label">Account</span>
          <p>{wallet.isConnected ? shortenAddress(wallet.account) : "Not connected"}</p>
        </div>
        <div>
          <span className="muted-label">Chain ID</span>
          <p>{wallet.chainId ?? "Unknown"}</p>
        </div>
        <div>
          <span className="muted-label">Contract</span>
          <p>{contractAddress ? shortenAddress(contractAddress) : "Deploy contract first"}</p>
        </div>
      </div>
      <button className="primary-button" onClick={onConnect} disabled={!wallet.hasMetaMask || isConnecting}>
        {wallet.isConnected ? "Reconnect wallet" : "Connect MetaMask"}
      </button>
    </section>
  );
}

