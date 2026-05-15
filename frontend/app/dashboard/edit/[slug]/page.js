"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { posts as postsApi } from "@/lib/api";
import PostForm from "@/components/posts/PostForm";
import Spinner from "@/components/ui/Spinner";

export default function EditPostPage({ params }) {
  const router  = useRouter();
  const [post, setPost]       = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    postsApi.get(params.slug)
      .then(setPost)
      .catch(() => router.replace("/dashboard"));
  }, [params.slug, router]);

  async function handleSubmit(formData) {
    setLoading(true);
    try {
      await postsApi.update(params.slug, formData);
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  }

  if (!post) return <Spinner />;

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-900 mb-6">Edit Post</h1>
      <PostForm initialData={post} onSubmit={handleSubmit} loading={loading} />
    </div>
  );
}