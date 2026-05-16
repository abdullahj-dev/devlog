"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";  // ← useParams for client
import { posts as postsApi } from "@/lib/api";
import PostForm from "@/components/posts/PostForm";
import Spinner from "@/components/ui/Spinner";

export default function EditPostPage() {
  const router        = useRouter();
  const params        = useParams();          // ← use useParams() not props.params
  const slug          = params.slug;
  const [post, setPost]       = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!slug) return;
    postsApi.get(slug)
      .then(setPost)
      .catch(() => router.replace("/dashboard"));
  }, [slug, router]);

  async function handleSubmit(formData) {
    setLoading(true);
    try {
      await postsApi.update(slug, formData);
      router.push("/dashboard");
    } catch (err) {
      // Re-throw so PostForm can show field errors
      throw err;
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