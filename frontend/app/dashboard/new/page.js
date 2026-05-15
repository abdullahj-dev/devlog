"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { posts as postsApi } from "@/lib/api";
import PostForm from "@/components/posts/PostForm";

export default function NewPostPage() {
  const router  = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData) {
    setLoading(true);
    try {
      const post = await postsApi.create(formData);
      router.push(`/dashboard`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 mb-6">New Post</h1>
      <PostForm onSubmit={handleSubmit} loading={loading} />
    </div>
  );
}