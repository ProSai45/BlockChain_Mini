import { useState } from "react";

export default function CreateContentForm({ disabled, onSubmit, pending }) {
  const [title, setTitle] = useState("");
  const [descriptionHash, setDescriptionHash] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    await onSubmit({ title, descriptionHash });
    setTitle("");
    setDescriptionHash("");
  };

  return (
    <section className="panel">
      <div>
        <p className="panel-label">Creator action</p>
        <h2>Register new content</h2>
      </div>
      <form className="form-grid" onSubmit={handleSubmit}>
        <label>
          Title
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Campus builder launch teaser"
            disabled={disabled || pending}
          />
        </label>
        <label>
          Description hash
          <input
            value={descriptionHash}
            onChange={(event) => setDescriptionHash(event.target.value)}
            placeholder="ipfs://..."
            disabled={disabled || pending}
          />
        </label>
        <button className="primary-button" type="submit" disabled={disabled || pending}>
          {pending ? "Registering..." : "Register content"}
        </button>
      </form>
    </section>
  );
}

