import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-6">
      <h1 className="text-4xl font-bold text-gray-900">
        Welcome to DevLog
      </h1>
      <p className="text-gray-500 max-w-md">
        A place for developers to write, share ideas, and read about what others are building.
      </p>
      <div className="flex gap-3">
        <Link
          href="/posts"
          className="bg-blue-600 text-white px-5 py-2.5 rounded-md hover:bg-blue-700 font-medium"
        >
          Read Posts
        </Link>
        <Link
          href="/register"
          className="bg-white text-gray-800 border px-5 py-2.5 rounded-md hover:bg-gray-50 font-medium"
        >
          Start Writing
        </Link>
      </div>
    </div>
  );
}