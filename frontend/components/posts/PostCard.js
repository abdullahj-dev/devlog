import Link from "next/link";

export default function PostCard({ post }) {
  return (
    <article className="bg-white rounded-lg border p-5 hover:shadow-sm transition-shadow">

      <div className="flex gap-2 flex-wrap mb-2">
        {post.tags.map((tag) => (
          <Link
            key={tag.slug}
            href={`/tags/${tag.slug}`}
            className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full hover:bg-blue-100"
          >
            {tag.name}
          </Link>
        ))}
      </div>

      <Link href={`/posts/${post.slug}`}>
        <h2 className="font-semibold text-gray-900 text-lg mb-1 hover:text-blue-600">
          {post.title}
        </h2>
      </Link>

      <p className="text-gray-500 text-sm mb-3 line-clamp-2">
        {post.excerpt}
      </p>

      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>By {post.author.name}</span>
        <div className="flex gap-3">
          <span>{post.comment_count} comments</span>
          <span>{new Date(post.created_at).toLocaleDateString()}</span>
        </div>
      </div>

    </article>
  );
}