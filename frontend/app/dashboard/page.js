"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { posts as postsApi } from "@/lib/api";
import Spinner from "@/components/ui/Spinner";
import Button from "@/components/ui/Button";

export default function DashboardPage() {
  const [myPosts, setMyPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    postsApi.myPosts()
      .then((data) => setMyPosts(data.results || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function handlePublishToggle(post) {
    try {
      if (post.status === "published") {
        await postsApi.unpublish(post.slug);
      } else {
        await postsApi.publish(post.slug);
      }
      // Update local state
      setMyPosts((prev) =>
        prev.map((p) =>
          p.slug === post.slug
            ? { ...p, status: p.status === "published" ? "draft" : "published" }
            : p
        )
      );
    } catch {
      alert("Failed to update post status.");
    }
  }

  async function handleDelete(slug) {
    if (!confirm("Delete this post permanently?")) return;
    try {
      await postsApi.delete(slug);
      setMyPosts((prev) => prev.filter((p) => p.slug !== slug));
    } catch {
      alert("Failed to delete post.");
    }
  }

  if (loading) return <Spinner />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900">My Posts</h1>
        <Link href="/dashboard/new">
          <Button>New Post</Button>
        </Link>
      </div>

      {myPosts.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="mb-4">No posts yet.</p>
          <Link href="/dashboard/new">
            <Button>Write your first post</Button>
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {myPosts.map((post) => (
            <div
              key={post.id}
              className="bg-white border rounded-lg p-4 flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      post.status === "published"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {post.status}
                  </span>
                </div>
                <p className="font-medium text-gray-900 truncate">{post.title}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {new Date(post.created_at).toLocaleDateString()} · {post.comment_count} comments
                </p>
              </div>

              <div className="flex gap-2 shrink-0">
                <Link href={`/dashboard/edit/${post.slug}`}>
                  <Button variant="ghost">Edit</Button>
                </Link>
                <Button
                  variant="secondary"
                  onClick={() => handlePublishToggle(post)}
                >
                  {post.status === "published" ? "Unpublish" : "Publish"}
                </Button>
                <Button
                  variant="danger"
                  onClick={() => handleDelete(post.slug)}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}