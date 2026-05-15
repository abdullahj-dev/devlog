"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { tags as tagsApi } from "@/lib/api";

export default function TagFilter({ activeTag }) {
  const [tagList, setTagList] = useState([]);

  useEffect(() => {
    tagsApi.list()
      .then((data) => setTagList(data.results || data))
      .catch(() => {});
  }, []);

  if (tagList.length === 0) return null;

  return (
    <div className="flex gap-2 flex-wrap mb-6">
      <Link
        href="/posts"
        className={`text-sm px-3 py-1 rounded-full border transition-colors ${
          !activeTag
            ? "bg-blue-600 text-white border-blue-600"
            : "text-gray-500 border-gray-200 hover:border-gray-400"
        }`}
      >
        All
      </Link>
      {tagList.map((tag) => (
        <Link
          key={tag.slug}
          href={`/posts?tag=${tag.slug}`}
          className={`text-sm px-3 py-1 rounded-full border transition-colors ${
            activeTag === tag.slug
              ? "bg-blue-600 text-white border-blue-600"
              : "text-gray-500 border-gray-200 hover:border-gray-400"
          }`}
        >
          {tag.name}
        </Link>
      ))}
    </div>
  );
}