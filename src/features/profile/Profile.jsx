import { useState } from "react";
import { tokenOf, objectOf } from "../../shared/api";

export default function Profile({ query, api, setToken }) {
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const changePassword = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setError("");
    setMessage("");
    try {
      const body = Object.fromEntries(new FormData(form));
      const result = await api("/users/change-password", {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      if (tokenOf(result)) setToken(tokenOf(result));
      form.reset();
      setMessage("Password changed.");
    } catch (err) {
      setError(err.message);
    }
  };
  if (query.isPending) return <p>Loading profile…</p>;
  if (query.isError) return <p className="error">{query.error.message}</p>;
  const user = objectOf(query.data, "user");
  return (
    <>
      <section className="card profile">
        <div className="avatar large">
          {(user.name || user.username || "U")[0].toUpperCase()}
        </div>
        <div>
          <h2>{user.name || user.username || "Profile"}</h2>
          <p className="muted">@{user.username || "user"}</p>
          <p>{user.email}</p>
        </div>
      </section>
      <form className="card settings" onSubmit={changePassword}>
        <h2>Change password</h2>
        <label>
          Current password
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
          />
        </label>
        <label>
          New password
          <input
            type="password"
            name="newPassword"
            autoComplete="new-password"
            required
          />
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {message && (
          <p className="success" role="status">
            {message}
          </p>
        )}
        <button className="primary">Change password</button>
      </form>
    </>
  );
}
