"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AuthCard from "@/components/AuthCard";
import FormField from "@/components/FormField";
import { useAuth } from "@/context/AuthContext";

function formatDate(value) {
  if (!value) {
    return "—";
  }

  return new Date(value).toLocaleString();
}

export default function ProfilePage() {
  const router = useRouter();
  const { isAuthenticated, loading, logout, fetchProfile, updateProfile, user } =
    useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [pageLoading, setPageLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [loading, isAuthenticated, router]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let active = true;

    async function loadProfile() {
      setPageLoading(true);
      setError("");

      try {
        const profile = await fetchProfile();
        if (!active) {
          return;
        }

        setForm({
          name: profile.name || "",
          email: profile.email || "",
          phone: profile.phone || "",
        });
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load profile");
        }
      } finally {
        if (active) {
          setPageLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [isAuthenticated, fetchProfile]);

  const handleChange = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      await updateProfile(form);
      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update profile");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !isAuthenticated || pageLoading) {
    return (
      <div className="flex flex-1 items-center justify-center px-6 py-16">
        <p className="text-sm text-zinc-500">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 items-center justify-center px-6 py-16">
      <AuthCard
        title="Your profile"
        subtitle="View and update your account details from the protected profile endpoint."
      >
        <div className="mb-6 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          <p>
            <span className="font-medium text-zinc-900 dark:text-zinc-200">
              User ID:
            </span>{" "}
            {user?.id}
          </p>
          <p className="mt-1">
            <span className="font-medium text-zinc-900 dark:text-zinc-200">
              Created:
            </span>{" "}
            {formatDate(user?.createdAt)}
          </p>
          <p className="mt-1">
            <span className="font-medium text-zinc-900 dark:text-zinc-200">
              Updated:
            </span>{" "}
            {formatDate(user?.updatedAt)}
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <FormField
            id="name"
            label="Full name"
            value={form.name}
            onChange={handleChange("name")}
            required
            autoComplete="name"
          />
          <FormField
            id="email"
            label="Email"
            type="email"
            value={form.email}
            onChange={handleChange("email")}
            required
            autoComplete="email"
          />
          <FormField
            id="phone"
            label="Phone"
            type="tel"
            value={form.phone}
            onChange={handleChange("phone")}
            required
            autoComplete="tel"
          />

          {error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </p>
          ) : null}

          {success ? (
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
              {success}
            </p>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-12 flex-1 items-center justify-center rounded-full bg-zinc-900 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              {submitting ? "Saving..." : "Save changes"}
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex h-12 flex-1 items-center justify-center rounded-full border border-zinc-300 text-sm font-medium text-zinc-900 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-50 dark:hover:bg-zinc-900"
            >
              Sign out
            </button>
          </div>
        </form>
      </AuthCard>
    </div>
  );
}
