"use client";

import { useState, useEffect } from "react";
import { tags as tagsApi } from "@/lib/api";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

export default function PostForm({ initialData = {}, onSubmit, loading }) {
  const [form, setForm] = useState({
    title:   initialData.title   || "",
    content: initialData.content || "",
    excerpt: initialData.excerpt || "",
    status:  initialData.status  || "draft",
    tag_ids: initialData.tags?.map((t) => t.id) || [],
  });
  const [errors, setErrors] = useState({});
  const [tagList, setTagList] = useState([]);

  useEffect(() => {
    tagsApi.list()
      .then((data) => setTagList(data.results || data))
      .catch(() => {});
  }, []);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
  }

  function toggleTag(tagId) {
    setForm((prev) => ({
      ...prev,
      tag_ids: prev.tag_ids.includes(tagId)
        ? prev.tag_ids.filter((id) => id !== tagId)
        : [...prev.tag_ids, tagId],
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrors({});
    try {
      await onSubmit(form);
    } catch (err) {
      setErrors(err.data || { general: "Something went wrong." });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {errors.general && (
        <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-md">
          {errors.general}
        </p>
      )}

      <Input
        label="Title"
        name="title"
        value={form.title}
        onChange={handleChange}
        error={errors.title?.[0]}
        required
      />

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">
          Content <span className="text-red-500">*</span>
        </label>
        <textarea
          name="content"
          value={form.content}
          onChange={handleChange}
          rows={12}
          className={`px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y ${
            errors.content ? "border-red-500" : "border-gray-300"
          }`}
          required
        />
        {errors.content && (
          <p className="text-xs text-red-500">{errors.content[0]}</p>
        )}
      </div>

      <Input
        label="Excerpt (optional — auto-generated if empty)"
        name="excerpt"
        value={form.excerpt}
        onChange={handleChange}
        error={errors.excerpt?.[0]}
      />

      {/* Tags */}
      {tagList.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-gray-700">Tags</p>
          <div className="flex flex-wrap gap-2">
            {tagList.map((tag) => (
              <button
                key={tag.id}
                type="button"
                onClick={() => toggleTag(tag.id)}
                className={`text-sm px-3 py-1 rounded-full border transition-colors ${
                  form.tag_ids.includes(tag.id)
                    ? "bg-blue-600 text-white border-blue-600"
                    : "text-gray-500 border-gray-200 hover:border-blue-400"
                }`}
              >
                {tag.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Status */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">Status</label>
        <select
          name="status"
          value={form.status}
          onChange={handleChange}
          className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </select>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" loading={loading}>
          Save post
        </Button>
      </div>
    </form>
  );
}