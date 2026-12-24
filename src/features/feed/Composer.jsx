import { useState } from "react";

export default function Composer({ kind, onSubmit }) {
  const [fileName, setFileName] = useState("");
  return (
    <form className="card composer" onSubmit={onSubmit} onReset={() => setFileName("")}>
      <h3>{kind === "post" ? "Share something" : "Add a comment"}</h3>
      <textarea
        name={kind === "post" ? "body" : "content"}
        required
        placeholder={
          kind === "post" ? "What is on your mind?" : "Write a comment…"
        }
      />
      <div className="form-row">
<label className="file-label"><input name="image" type="file" accept="image/*" onChange={(e) => setFileName(e.target.files?.[0]?.name || "")} /><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="8.5" cy="9" r="1.5" /><path d="m4 17 5-5 3 3 3-3 5 5" /></svg><span>{fileName || "Add image"}</span></label>
<button className="primary">          {kind === "post" ? "Post" : "Comment"}
        </button>
      </div>
    </form>
  );
}
