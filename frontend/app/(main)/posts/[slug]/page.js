import { notFound } from "next/navigation";
import { posts as postsApi } from "@/lib/api";
import CommentSection from "@/components/posts/CommentSection";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const data = await postsApi.list();
    return (data.results || []).map((post) => ({ slug: post.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;          // ← await params
  try {
    const post = await postsApi.get(slug);
    return {
      title: post.title,
      description: post.excerpt,
    };
  } catch {
    return { title: "Post not found" };
  }
}

export default async function PostDetailPage({ params }) {
  const { slug } = await params;          // ← await params

  let post;
  try {
    post = await postsApi.get(slug);
  } catch {
    notFound();
  }

  return (
    <article className="max-w-2xl mx-auto">

      <div className="flex gap-2 flex-wrap mb-4">
        {post.tags.map((tag) => (
          <a
            key={tag.slug}
            href={`/posts?tag=${tag.slug}`}
            className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full hover:bg-blue-100"
          >
            {tag.name}
          </a>
        ))}
      </div>

      <h1 className="text-3xl font-bold text-gray-900 mb-3">{post.title}</h1>

      <div className="flex items-center gap-3 text-sm text-gray-400 mb-8 pb-6 border-b">
        <span>By {post.author.name}</span>
        <span>·</span>
        <span>{new Date(post.created_at).toLocaleDateString("en-US", {
          year: "numeric", month: "long", day: "numeric"
        })}</span>
        <span>·</span>
        <span>{post.comments.length} comments</span>
      </div>

      <div className="prose prose-gray max-w-none mb-12 whitespace-pre-wrap leading-7 text-gray-700">
        {post.content}
      </div>

      <CommentSection postSlug={post.slug} initialComments={post.comments} />

    </article>
  );
}