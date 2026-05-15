import { posts as postsApi } from "@/lib/api";
import PostCard from "@/components/posts/PostCard";
import TagFilter from "@/components/posts/TagFilter";

// SSG — built at build time, revalidates every 60 seconds (ISR)
export const revalidate = 60;

export const metadata = {
  title: "Posts",
  description: "All published developer posts",
};

export default async function PostsPage({ searchParams }) {
  const tag = searchParams?.tag || "";

  let data;
  try {
    data = await postsApi.list(tag ? { tag } : {});
  } catch {
    data = { results: [] };
  }

  const allPosts = data.results || [];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {tag ? `Posts tagged "${tag}"` : "All Posts"}
        </h1>
        <span className="text-sm text-gray-400">{allPosts.length} posts</span>
      </div>

      <TagFilter activeTag={tag} />

      {allPosts.length === 0 ? (
        <p className="text-gray-400 text-center py-16">No posts yet.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {allPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}