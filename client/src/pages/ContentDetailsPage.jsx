import { Link, useParams } from "react-router-dom";
import DemoPanel from "../components/DemoPanel";
import SettlementSummary from "../components/SettlementSummary";
import SupporterList from "../components/SupporterList";
import EventTimeline from "../components/EventTimeline";
import { formatEth, formatTimestamp, getStateLabel, shortenAddress } from "../utils/formatters";

export default function ContentDetailsPage({
  canWrite,
  contents,
  events,
  onSupport,
  onMarkViral,
  pendingActionId
}) {
  const { contentId } = useParams();
  const content = contents.find((item) => item.id === Number(contentId));

  if (!content) {
    return (
      <section className="panel empty-state">
        <p>Content not found in the current view.</p>
        <Link className="text-link" to="/">
          Return to dashboard
        </Link>
      </section>
    );
  }

  return (
    <div className="details-grid">
      <div className="page-main">
        <section className="panel detail-hero">
          <div className="content-card-head">
            <div>
              <p className="panel-label">Content #{content.id}</p>
              <h2>{content.title}</h2>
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
              <p>{content.descriptionHash}</p>
            </div>
            <div>
              <span className="muted-label">Pool</span>
              <p>{formatEth(content.totalPool)}</p>
            </div>
            <div>
              <span className="muted-label">Created</span>
              <p>{formatTimestamp(content.createdAt)}</p>
            </div>
          </div>
          <div className="action-row">
            <button
              className="primary-button"
              onClick={() => onSupport(content.id)}
              disabled={!canWrite || content.settled || content.hasSupported || pendingActionId === content.id}
            >
              {pendingActionId === content.id ? "Submitting..." : "Support with 0.01 ETH"}
            </button>
            <button
              className="secondary-button"
              onClick={() => onMarkViral(content.id)}
              disabled={!canWrite || !content.isCreator || content.settled || content.supporterCount === 0 || pendingActionId === content.id}
            >
              {pendingActionId === content.id ? "Submitting..." : "Mark viral"}
            </button>
            <Link className="text-link" to="/">
              Back to dashboard
            </Link>
          </div>
        </section>

        <SettlementSummary
          content={content}
          currentWalletPayout={content.currentWalletPayout}
          payoutPreview={content.payoutPreview}
        />
        <SupporterList supporters={content.supporters} payouts={content.formattedPayouts} settled={content.settled} />
      </div>
      <div className="page-side">
        <DemoPanel wallet={content.walletSnapshot} selectedContent={content} />
        <EventTimeline events={events.filter((event) => event.contentId === content.id)} />
      </div>
    </div>
  );
}

