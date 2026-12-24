import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import NewsFeeds from "../features/feed/NewsFeeds";
import { idOf, cleanForm } from "../shared/utils";
import { request, objectOf } from "../shared/api";
import Auth from "../features/auth/Auth";
import Composer from "../features/feed/Composer";
import Detail from "../features/feed/Detail";
import Profile from "../features/profile/Profile";

export default function App() {
  const [token, setTokenState] = useState(
    () => sessionStorage.getItem("route-token") || "",
  );
  const [page, setPage] = useState(
    () => window.location.hash.slice(1) || "feed",
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const client = useQueryClient();
  useEffect(() => {
    const update = () => setPage(window.location.hash.slice(1) || "feed");
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  const setToken = (value) => {
    if (value) sessionStorage.setItem("route-token", value);
    else sessionStorage.removeItem("route-token");
    setTokenState(value);
  };
  const api = (path, options) => request(path, token, options);
  const profile = useQuery({
    queryKey: ["profile", token],
    queryFn: () => api("/users/profile-data"),
    enabled: !!token,
  });
  const user = profile.data ? objectOf(profile.data, "user") : {};
  const viewerId = idOf(user);
  const run = async (action) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action();
      await client.invalidateQueries();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  const create = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const body = cleanForm(form);
    run(async () => {
      await api("/posts", { method: "POST", body });
      form.reset();
    });
  };
  const editPost = (post) => {
    const value = window.prompt("Edit post", post.body || "");
    if (value === null || !value.trim()) return;
    const body = new FormData();
    body.append("body", value);
    run(() => api(`/posts/${idOf(post)}`, { method: "PUT", body }));
  };
  const deletePost = (post) => {
    if (window.confirm("Delete this post?"))
      run(async () => {
        await api(`/posts/${idOf(post)}`, { method: "DELETE" });
        window.location.hash = "feed";
      });
  };
  const logout = () => {
    setToken("");
    client.clear();
    setError("");
    window.location.hash = "feed";
  };
  if (!token) return <Auth onAuth={setToken} />;
  const postId = page.startsWith("post/") ? page.slice(5) : "";
  return (
    <>
      <header className="topbar">
        <a href="#feed" className="brand">
          <span className="logo">R</span> Route Social
        </a>
        <nav aria-label="Main navigation">
          <a href="#feed" className={page === "feed" ? "active" : ""}>
            Feed
          </a>
          <a href="#profile" className={page === "profile" ? "active" : ""}>
            Profile
          </a>
          <button className="link" onClick={logout}>
            Sign out
          </button>
        </nav>
      </header>
      <main className="layout">
        <aside>
          <h3>Community</h3>
          <a href="#feed">News feed</a>
          <a href="#profile">My profile</a>
        </aside>
        <div className="content">
          {error && (
            <p className="error card" role="alert">
              {error}
            </p>
          )}
          {busy && (
            <p className="muted" role="status">
              Saving…
            </p>
          )}
          {page === "profile" ? (
            <Profile query={profile} api={api} setToken={setToken} />
          ) : postId ? (
            <Detail
              key={postId}
              id={postId}
              token={token}
              api={api}
              viewerId={viewerId}
              onEditPost={editPost}
              onDeletePost={deletePost}
              run={run}
            />
          ) : (
            <>
              <div className="page-title">
                <div>
                  <span className="eyebrow">COMMUNITY</span>
                  <h1>News feed</h1>
                  <p className="muted">The latest from your community</p>
                </div>
              </div>
              <Composer kind="post" onSubmit={create} />
              <NewsFeeds
                api={api}
                token={token}
                viewerId={viewerId}
                onOpen={(id) => {
                  window.location.hash = `post/${id}`;
                }}
                onEdit={editPost}
                onDelete={deletePost}
              />
            </>
          )}
        </div>
      </main>
    </>
  );
}
