import { EXPECTED_CHAIN_ID, EXPECTED_NETWORK_NAME, EXPECTED_RPC_URL } from "../utils/contractConfig";

export default function NetworkBanner({ wallet, onSwitch, busy }) {
  if (!wallet.hasMetaMask) {
    return (
      <section className="banner banner-warning">
        Install MetaMask to use the local prototype.
      </section>
    );
  }

  if (!wallet.isConnected) {
    return (
      <section className="banner banner-info">
        Connect MetaMask, switch to Ganache, and import the demo accounts before using the app.
      </section>
    );
  }

  if (wallet.isCorrectNetwork) {
    return (
      <section className="banner banner-success">
        Connected to Ganache Local on chain ID {EXPECTED_CHAIN_ID}.
      </section>
    );
  }

  return (
    <section className="banner banner-warning network-banner">
      <div>
        Wrong network selected. Use <strong>{EXPECTED_NETWORK_NAME}</strong> at <strong>{EXPECTED_RPC_URL}</strong> on
        chain ID <strong>{EXPECTED_CHAIN_ID}</strong>.
      </div>
      <button className="secondary-button" onClick={onSwitch} disabled={busy}>
        Switch network
      </button>
    </section>
  );
}

