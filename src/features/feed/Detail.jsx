import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { idOf, arrayOf, cleanForm } from "../../shared/utils";
import { objectOf } from "../../shared/api";
import PostCard from "./PostCard";
import Composer from "./Composer";

export default function Detail({ id, token, api, viewerId, onEditPost, onDeletePost, run }) {
  const [page, setPage] = useState(1);
  const postQuery = useQuery({
    queryKey: ["post", id, token],
    queryFn: () => api(`/posts/${id}`),
    enabled: !!id,
  });
  const commentsQuery = useQuery({
    queryKey: ["comments", id, page, token],
    queryFn: () => api(`/posts/${id}/comments?page=${page}&limit=10`),
    enabled: !!id,
  });
  const submit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const body = cleanForm(form);
    run(async () => {
      await api(`/posts/${id}/comments`, { method: "POST", body });
      form.reset();
      setPage(1);
    });
  };
  const edit = (comment) => {
    const value = window.prompt("Edit comment", comment.content || "");
    if (value === null || !value.trim()) return;
    const body = new FormData();
    body.append("content", value);
    run(() =>
      api(`/posts/${id}/comments/${idOf(comment)}`, { method: "PUT", body }),
    );
  };
  const remove = (comment) => {
    if (window.confirm("Delete this comment?"))
      run(() =>
        api(`/posts/${id}/comments/${idOf(comment)}`, { method: "DELETE" }),
      );
  };
  if (postQuery.isPending) return <p>Loading post…</p>;
  if (postQuery.isError)
    return <p className="error">{postQuery.error.message}</p>;
  const post = objectOf(postQuery.data, "post");
  const comments = arrayOf(commentsQuery.data, "comments");
  return (
    <>
      <button
        className="link back"
        onClick={() => {
          window.location.hash = "feed";
        }}
      >
        ← Back to feed
      </button>
      <PostCard
        post={post}
        api={api}
        viewerId={viewerId}
        onOpen={() => document.getElementById("comments")?.focus()}
        onEdit={onEditPost}
        onDelete={onDeletePost}
      />
      <h2 id="comments" tabIndex={-1}>Comments</h2>
      <Composer kind="comment" onSubmit={submit} />
      {commentsQuery.isPending ? (
        <p>Loading comments…</p>
      ) : commentsQuery.isError ? (
        <p className="error">{commentsQuery.error.message}</p>
      ) : comments.length ? (
        comments.map((comment) => {
          const author =
            comment.user || comment.author || comment.commentCreator || {};
          const mine = viewerId && idOf(author) === viewerId;
          const image =
            typeof comment.image === "string"
              ? comment.image
              : comment.image?.url;
          return (
            <article className="card comment" key={idOf(comment)}>
              <strong>{author.name || author.username || "User"}</strong>
              <p>{comment.content}</p>
              {image && (
                <img
                  className="post-image"
                  src={image}
                  alt="Comment attachment"
                />
              )}
              {mine && (
                <div className="actions">
                  <button className="link" onClick={() => edit(comment)}>
                    Edit
                  </button>
                  <button
                    className="link danger"
                    onClick={() => remove(comment)}
                  >
                    Delete
                  </button>
                </div>
              )}
            </article>
          );
        })
      ) : (
        <p className="muted">No comments yet.</p>
      )}
      <div className="pagination">
        <button onClick={() => setPage(page - 1)} disabled={page === 1}>
          Previous
        </button>
        <span>Page {page}</span>
        <button
          onClick={() => setPage(page + 1)}
          disabled={comments.length < 10}
        >
          Next
        </button>
      </div>
    </>
  );
}
