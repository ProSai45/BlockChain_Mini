import ContentGrid from "../components/ContentGrid";
import CreateContentForm from "../components/CreateContentForm";
import EventTimeline from "../components/EventTimeline";

export default function DashboardPage({
  canWrite,
  contents,
  events,
  onCreateContent,
  onMarkViral,
  onSupport,
  pendingActionId,
  txPending
}) {
  return (
    <div className="page-grid">
      <div className="page-main">
        <CreateContentForm disabled={!canWrite} onSubmit={onCreateContent} pending={txPending} />
        <ContentGrid
          contents={contents}
          onSupport={onSupport}
          onMarkViral={onMarkViral}
          actionsDisabled={!canWrite}
          actionPendingId={pendingActionId}
        />
      </div>
      <div className="page-side">
        <EventTimeline events={events} />
      </div>
    </div>
  );
}

