import { formatTimestamp, shortenAddress } from "../utils/formatters";

export default function EventTimeline({ events }) {
  return (
    <section className="panel">
      <div>
        <p className="panel-label">Timeline</p>
        <h2>Contract events</h2>
      </div>
      {events.length === 0 ? (
        <p>No events yet.</p>
      ) : (
        <ul className="timeline-list">
          {events.map((event) => (
            <li key={event.id} className="timeline-row">
              <div>
                <strong>{event.label}</strong>
                <p>{event.description}</p>
              </div>
              <div className="timeline-meta">
                <span>{formatTimestamp(event.timestamp)}</span>
                <span>{shortenAddress(event.actor)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

