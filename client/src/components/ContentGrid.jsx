import ContentCard from "./ContentCard";

export default function ContentGrid(props) {
  if (!props.contents.length) {
    return (
      <section className="panel empty-state">
        No content has been registered yet. Connect the creator wallet and register the first item to start the demo.
      </section>
    );
  }

  return (
    <section className="content-grid">
      {props.contents.map((content) => (
        <ContentCard key={content.id} content={content} {...props} />
      ))}
    </section>
  );
}

