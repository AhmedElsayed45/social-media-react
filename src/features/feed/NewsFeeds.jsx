import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { idOf, arrayOf } from "../../shared/utils";
import PostCard from "./PostCard";

export default function NewsFeeds({
  api,
  token,
  viewerId,
  onOpen,
  onEdit,
  onDelete,
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [order, setOrder] = useState("newest");
  const { data, isPending, isError, error } = useQuery({
    queryKey: ["posts", token],
    queryFn: () => api("/posts"),
    enabled: !!token,
  });
  if (isPending) return <p>Loading posts…</p>;
  if (isError)
    return <p className="error">Could not load posts: {error.message}</p>;
  const posts = arrayOf(data, "posts");
  const visiblePosts = posts
    .filter((post) =>
      [
        post.body,
        post.content,
        (post.user || post.author || post.createdBy || {}).name,
        (post.user || post.author || post.createdBy || {}).username,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
    )
    .filter(
      (post) =>
        filter === "all" ||
        (filter === "photos"
          ? Boolean(post.image)
          : Boolean(
              viewerId &&
              idOf(post.user || post.author || post.createdBy || {}) ===
                viewerId,
            )),
    )
    .sort(
      (a, b) =>
        (order === "oldest" ? 1 : -1) *
        ((Date.parse(a.createdAt) || 0) - (Date.parse(b.createdAt) || 0)),
    );
  return (
    <section aria-label="News feed">
      <div className="feed-tools">
        <input
          type="search"
          aria-label="Search posts"
          placeholder="Search posts or people"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          aria-label="Filter posts"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All posts</option>
          <option value="photos">With images</option>
          <option value="mine">My posts</option>
        </select>
        <select
          aria-label="Sort posts"
          value={order}
          onChange={(e) => setOrder(e.target.value)}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>
      {visiblePosts.length ? (
        visiblePosts.map((post) => (
          <PostCard
            key={idOf(post)}
            post={post}
            api={api}
            viewerId={viewerId}
            onOpen={onOpen}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))
      ) : (
        <div className="card">
          No posts found. Try another search or filter.
        </div>
      )}
    </section>
  );
}
