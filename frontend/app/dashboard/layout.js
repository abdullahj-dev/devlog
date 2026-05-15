"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import Spinner from "@/components/ui/Spinner";

export default function DashboardLayout({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  if (loading) return <Spinner size="lg" />;
  if (!user)   return null; // redirecting

  return (
    <div className="flex gap-8">

      {/* Sidebar */}
      <aside className="w-44 shrink-0">
        <nav className="flex flex-col gap-1 sticky top-20">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2 px-2">
            Dashboard
          </p>
          <Link
            href="/dashboard"
            className="text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 px-2 py-1.5 rounded-md"
          >
            My Posts
          </Link>
          <Link
            href="/dashboard/new"
            className="text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 px-2 py-1.5 rounded-md"
          >
            New Post
          </Link>
          <Link
            href="/dashboard/profile"
            className="text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 px-2 py-1.5 rounded-md"
          >
            Profile
          </Link>
        </nav>
      </aside>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {children}
      </div>

    </div>
  );
}