"use client";

import { useState } from "react";
import { comments as commentsApi } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import Button from "@/components/ui/Button";

export default function CommentSection({ postSlug, initialComments }) {
  const { user } = useAuth();
  const [commentList, setCommentList] = useState(initialComments || []);
  const [text, setText]               = useState("");
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    setError("");

    try {
      const newComment = await commentsApi.create(postSlug, { content: text });
      setCommentList((prev) => [...prev, newComment]);
      setText("");
    } catch {
      setError("Failed to post comment. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(commentId) {
    try {
      await commentsApi.delete(postSlug, commentId);
      setCommentList((prev) => prev.filter((c) => c.id !== commentId));
    } catch {
      alert("Failed to delete comment.");
    }
  }

  return (
    <section>
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        Comments ({commentList.length})
      </h2>

      {/* Comment list */}
      <div className="flex flex-col gap-4 mb-8">
        {commentList.length === 0 && (
          <p className="text-gray-400 text-sm">No comments yet. Be the first.</p>
        )}
        {commentList.map((comment) => (
          <div key={comment.id} className="bg-white border rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">
                {comment.author.name}
              </span>
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-400">
                  {new Date(comment.created_at).toLocaleDateString()}
                </span>
                {user?.id === comment.author.id && (
                  <button
                    onClick={() => handleDelete(comment.id)}
                    className="text-xs text-red-400 hover:text-red-600"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
            <p className="text-sm text-gray-600">{comment.content}</p>
          </div>
        ))}
      </div>

      {/* Add comment form — only for logged in users */}
      {user ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <h3 className="text-sm font-medium text-gray-700">Add a comment</h3>
          {error && (
            <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-md">
              {error}
            </p>
          )}
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            placeholder="Write something..."
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            required
          />
          <div className="flex justify-end">
            <Button type="submit" loading={loading}>
              Post comment
            </Button>
          </div>
        </form>
      ) : (
        <p className="text-sm text-gray-400 bg-gray-50 px-4 py-3 rounded-md">
          <a href="/login" className="text-blue-600 hover:underline">Log in</a>{" "}
          to leave a comment.
        </p>
      )}
    </section>
  );
}