"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { auth } from "@/lib/api";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

export default function ProfilePage() {
  const { user, login } = useAuth();
  const [form, setForm]     = useState({
    name: user?.name || "",
    bio:  user?.profile?.bio || "",
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved]     = useState(false);
  const [errors, setErrors]   = useState({});

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setSaved(false);
    setErrors({});
    try {
      await auth.updateMe(form);
      setSaved(true);
    } catch (err) {
      setErrors(err.data || { general: "Update failed." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md">
      <h1 className="text-xl font-bold text-gray-900 mb-6">Profile</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {saved && (
          <p className="text-sm text-green-700 bg-green-50 px-3 py-2 rounded-md">
            Profile updated.
          </p>
        )}
        {errors.general && (
          <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-md">
            {errors.general}
          </p>
        )}

        <div>
          <p className="text-sm text-gray-400 mb-4">{user?.email}</p>
        </div>

        <Input
          label="Display name"
          name="name"
          value={form.name}
          onChange={handleChange}
          error={errors.name?.[0]}
        />

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">Bio</label>
          <textarea
            name="bio"
            value={form.bio}
            onChange={handleChange}
            rows={4}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            placeholder="Tell others about yourself..."
          />
        </div>

        <Button type="submit" loading={loading}>
          Save changes
        </Button>
      </form>
    </div>
  );
}