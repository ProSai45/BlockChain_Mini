import { getEarlynessBadge, shortenAddress } from "../utils/formatters";

export default function SupporterList({ supporters, payouts = {}, settled }) {
  return (
    <section className="panel">
      <div>
        <p className="panel-label">Arrival order</p>
        <h2>Early supporters</h2>
      </div>
      {supporters.length === 0 ? (
        <p>No supporters yet.</p>
      ) : (
        <ol className="supporter-list">
          {supporters.map((wallet, index) => (
            <li key={wallet} className="supporter-row">
              <div>
                <strong>#{index + 1}</strong> {shortenAddress(wallet)}
              </div>
              <div>
                <span className="badge-chip">{getEarlynessBadge(index + 1)}</span>
                {settled && payouts[wallet] && <span className="payout-chip">{payouts[wallet]}</span>}
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

