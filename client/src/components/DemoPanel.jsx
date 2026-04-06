import { MAX_SUPPORTERS } from "../utils/contractConfig";
import { getEarlynessBadge, shortenAddress } from "../utils/formatters";

export default function DemoPanel({ wallet, selectedContent }) {
  const role = !wallet.isConnected
    ? "Disconnected"
    : !selectedContent
      ? "Observer"
      : selectedContent.isCreator
        ? "Creator"
        : selectedContent.hasSupported
          ? "Supporter"
          : "Potential supporter";

  return (
    <section className="panel">
      <div>
        <p className="panel-label">Demo panel</p>
        <h2>Current wallet state</h2>
      </div>
      <div className="meta-grid">
        <div>
          <span className="muted-label">Wallet</span>
          <p>{shortenAddress(wallet.account)}</p>
        </div>
        <div>
          <span className="muted-label">Role</span>
          <p>{role}</p>
        </div>
        <div>
          <span className="muted-label">Network</span>
          <p>{wallet.isCorrectNetwork ? "Ganache Local" : "Wrong network"}</p>
        </div>
        <div>
          <span className="muted-label">Content state</span>
          <p>{selectedContent ? (selectedContent.settled ? "Viral Settled" : "Open") : "Choose content"}</p>
        </div>
      </div>
      {selectedContent && (
        <div className="demo-highlights">
          <p>
            Supporter slots filled:{" "}
            <strong>
              {selectedContent.supporterCount}/{MAX_SUPPORTERS}
            </strong>
          </p>
          <p>
            Support status: <strong>{selectedContent.hasSupported ? "Already supported" : "Not yet supported"}</strong>
          </p>
          <p>
            Position: <strong>{selectedContent.position || "Not supported"}</strong>
          </p>
          <p>
            Earlyness badge: <strong>{getEarlynessBadge(selectedContent.position)}</strong>
          </p>
        </div>
      )}
    </section>
  );
}

