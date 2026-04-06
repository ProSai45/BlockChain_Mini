import { Link } from "react-router-dom";
import { MAX_SUPPORTERS, SUPPORT_AMOUNT_ETH } from "../utils/contractConfig";
import {
  formatEth,
  formatTimestamp,
  getEarlynessBadge,
  getStateLabel,
  shortenAddress,
  shortenHash
} from "../utils/formatters";

export default function ContentCard({
  content,
  onSupport,
  onMarkViral,
  actionsDisabled,
  actionPendingId
}) {
  const supportDisabled =
    actionsDisabled || content.settled || content.hasSupported || content.supporterCount >= MAX_SUPPORTERS;
  const viralDisabled = actionsDisabled || content.settled || !content.isCreator || content.supporterCount === 0;

  return (
    <article className="panel content-card">
      <div className="content-card-head">
        <div>
          <p className="panel-label">Content #{content.id}</p>
          <h3>{content.title}</h3>
        </div>
        <span className={`state-chip ${content.settled ? "state-settled" : "state-open"}`}>
          {getStateLabel(content.settled)}
        </span>
      </div>

      <div className="meta-grid">
        <div>
          <span className="muted-label">Creator</span>
          <p>{shortenAddress(content.creator)}</p>
        </div>
        <div>
          <span className="muted-label">Description hash</span>
          <p>{shortenHash(content.descriptionHash)}</p>
        </div>
        <div>
          <span className="muted-label">Supporters</span>
          <p>
            {content.supporterCount}/{MAX_SUPPORTERS}
          </p>
        </div>
        <div>
          <span className="muted-label">Pool</span>
          <p>{formatEth(content.totalPool)}</p>
        </div>
      </div>

      <div className="content-card-notes">
        <p>
          Fixed support amount: <strong>{SUPPORT_AMOUNT_ETH} ETH</strong>
        </p>
        <p>Created at: {formatTimestamp(content.createdAt)}</p>
        {content.hasSupported && (
          <p>
            Your rank: <strong>#{content.position}</strong> · {getEarlynessBadge(content.position)}
          </p>
        )}
      </div>

      <div className="action-row">
        <button
          className="primary-button"
          onClick={() => onSupport(content.id)}
          disabled={supportDisabled || actionPendingId === content.id}
        >
          {actionPendingId === content.id ? "Submitting..." : "Support"}
        </button>
        <button
          className="secondary-button"
          onClick={() => onMarkViral(content.id)}
          disabled={viralDisabled || actionPendingId === content.id}
        >
          {actionPendingId === content.id ? "Submitting..." : "Mark viral"}
        </button>
        <Link className="text-link" to={`/content/${content.id}`}>
          View details
        </Link>
      </div>
    </article>
  );
}

