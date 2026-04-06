import { formatEth, formatTimestamp } from "../utils/formatters";

export default function SettlementSummary({ content, currentWalletPayout, payoutPreview }) {
  return (
    <section className="panel">
      <div>
        <p className="panel-label">Settlement</p>
        <h2>{content.settled ? "Payout receipt" : "Payout preview"}</h2>
      </div>

      <div className="meta-grid">
        <div>
          <span className="muted-label">Total pool</span>
          <p>{formatEth(content.totalPool)}</p>
        </div>
        <div>
          <span className="muted-label">Supporter count</span>
          <p>{content.supporterCount}</p>
        </div>
        <div>
          <span className="muted-label">Base share</span>
          <p>{formatEth(payoutPreview.baseShare)}</p>
        </div>
        <div>
          <span className="muted-label">Remainder</span>
          <p>{payoutPreview.remainder.toString()} wei</p>
        </div>
      </div>

      {content.settled ? (
        <div className="summary-callout">
          <p>Payout executed successfully.</p>
          <p>Settlement time: {formatTimestamp(content.viralAt)}</p>
          <p>Your payout: {formatEth(currentWalletPayout || 0n)}</p>
        </div>
      ) : (
        <div className="summary-callout">
          <p>
            If the creator marked this content viral now, each supporter would receive {formatEth(payoutPreview.baseShare)}
            , and the earliest {payoutPreview.remainder.toString()} supporters would each receive 1 extra wei.
          </p>
        </div>
      )}
    </section>
  );
}

