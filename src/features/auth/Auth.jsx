import { useState } from "react";
import { request, tokenOf } from "../../shared/api";

export default function Auth({ onAuth }) {
  const [signup, setSignup] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const body = Object.fromEntries(new FormData(event.currentTarget));
      const result = await request(
        signup ? "/users/signup" : "/users/signin",
        "",
        { method: "POST", body: JSON.stringify(body) },
      );
      const token = tokenOf(result);
      if (!token) throw new Error("No token was returned. Please sign in.");
      onAuth(token);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="auth-wrap">
      <div className="brand-block">
        <span className="logo">R</span>
        <h1>Route Social</h1>
        <p>Connect, share and keep up with your community.</p>
      </div>
      <form key={String(signup)} className="card auth" onSubmit={submit}>
        <h2>{signup ? "Create an account" : "Welcome back"}</h2>
        <p className="muted">
          {signup ? "Join the conversation." : "Sign in to see your feed."}
        </p>
        {signup && (
          <>
            <label>
              Name
              <input name="name" required autoComplete="name" />
            </label>
            <label>
              Username
              <input name="username" required autoComplete="username" />
            </label>
          </>
        )}
        <label>
          Email
          <input name="email" type="email" required autoComplete="email" />
        </label>
        {signup && (
          <>
            <label>
              Date of birth
              <input name="dateOfBirth" type="date" required />
            </label>
            <label>
              Gender
              <select name="gender" required defaultValue="">
                <option value="" disabled>
                  Select gender
                </option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </label>
          </>
        )}
        <label>
          Password
          <input
            name="password"
            type="password"
            required
            autoComplete={signup ? "new-password" : "current-password"}
          />
        </label>
        {signup && (
          <label>
            Confirm password
            <input
              name="rePassword"
              type="password"
              required
              autoComplete="new-password"
            />
          </label>
        )}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="primary" disabled={busy}>
          {busy ? "Please wait…" : signup ? "Sign up" : "Sign in"}
        </button>
        <button
          type="button"
          className="link"
          onClick={() => {
            setError("");
            setSignup(!signup);
          }}
        >
          {signup
            ? "Already have an account? Sign in"
            : "New here? Create an account"}
        </button>
      </form>
    </main>
  );
}
