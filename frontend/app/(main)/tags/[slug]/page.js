import { posts as postsApi } from "@/lib/api";
import PostCard from "@/components/posts/PostCard";
import Link from "next/link";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  return { title: `Posts tagged: ${params.slug}` };
}

export default async function TagPage({ params }) {
  let data;
  try {
    data = await postsApi.list({ tag: params.slug });
  } catch {
    data = { results: [] };
  }

  const taggedPosts = data.results || [];

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link href="/posts" className="text-sm text-gray-400 hover:text-gray-600">
          ← All posts
        </Link>
        <span className="text-sm text-gray-300">/</span>
        <h1 className="text-xl font-semibold text-gray-900">#{params.slug}</h1>
      </div>

      {taggedPosts.length === 0 ? (
        <p className="text-gray-400 text-center py-16">No posts with this tag.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {taggedPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}