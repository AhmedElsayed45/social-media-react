import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { idOf } from "../../shared/utils";

export default function PostCard({ post, viewerId, onOpen, onEdit, onDelete, api }) {
  const author = post.user || post.author || post.createdBy || {};
  const image = typeof post.image === "string" ? post.image : post.image?.url;
  const mine = viewerId && idOf(author) === viewerId;
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const liked =
    Array.isArray(post.likes) &&
    post.likes.some(
      (item) => (typeof item === "string" ? item : idOf(item)) === viewerId,
    );
  const toggleLike = async () => {
    setBusy(true);
    setStatus("");
    try {
      await api(`/posts/${idOf(post)}/like`, { method: "PUT" });
      await Promise.all([
        client.invalidateQueries({ queryKey: ["posts"] }),
        client.invalidateQueries({ queryKey: ["post", idOf(post)] }),
      ]);
    } catch (error) {
      setStatus(error.message || "Could not update like");
    } finally {
      setBusy(false);
    }
  };
  const sharePost = async () => {
    const url = new URL(`#post/${idOf(post)}`, window.location.href).href;
    setStatus("");
    try {
      if (navigator.share) {
        await navigator.share({ title: "Route Social", url });
      } else {
        await navigator.clipboard.writeText(url);
        setStatus("Link copied");
      }
    } catch (error) {
      if (error.name !== "AbortError") setStatus("Could not share link");
    }
  };

  return (
    <article className="card post">
      <div className="post-head">
        <div className="avatar">
          {(author.name || author.username || "U")[0].toUpperCase()}
        </div>
        <div>
          <strong>{author.name || author.username || "User"}</strong>
          <small>
            {post.createdAt ? new Date(post.createdAt).toLocaleString() : ""}
          </small>
        </div>
      </div>
      <p className="post-body">{post.body || post.content}</p>
      {image && (
        <img className="post-image" src={image} alt="Post attachment" />
      )}
      <div className="actions">
        <div className="engagement">
          <button
            type="button"
            className={`engage-button ${liked ? "is-liked" : ""}`}
            onClick={toggleLike}
            disabled={busy}
            aria-pressed={liked}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />
            </svg>
            <span>
              {liked ? "Liked" : "Like"}{" "}
              {post.likesCount ?? post.likes?.length ?? 0}
            </span>
          </button>
          <button
            type="button"
            className="engage-button"
            onClick={() => onOpen(idOf(post))}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-3.7-.8L3 21l1.8-5.2A8.5 8.5 0 1 1 21 11.5Z" />
            </svg>
            <span>Comment {post.commentsCount ?? 0}</span>
          </button>
          <button type="button" className="engage-button" onClick={sharePost}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M14 4l7 7-7 7v-4c-5 0-8 1-11 5 1-7 4-11 11-11V4Z" />
            </svg>
            <span>Share</span>
          </button>
        </div>
        {status && (
          <span className="engagement-status" role="status">
            {status}
          </span>
        )}
        {mine && (
          <>
            <button type="button" className="link" onClick={() => onEdit(post)}>
              Edit
            </button>
            <button
              type="button"
              className="link danger"
              onClick={() => onDelete(post)}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </article>
  );
}
