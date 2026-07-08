"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AuthCard from "@/components/AuthCard";
import AuthDivider from "@/components/AuthDivider";
import FormField from "@/components/FormField";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(form);
      router.push("/profile");
    } catch (err) {
      setError(err.message || "Unable to sign in");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center px-6 py-16">
      <AuthCard
        title="Welcome back"
        subtitle="Sign in with your email and password to access your profile."
      >
        <form className="space-y-5" onSubmit={handleSubmit}>
          <FormField
            id="email"
            label="Email"
            type="email"
            value={form.email}
            onChange={handleChange("email")}
            required
            autoComplete="email"
            placeholder="john@example.com"
          />
          <FormField
            id="password"
            label="Password"
            type="password"
            value={form.password}
            onChange={handleChange("password")}
            required
            autoComplete="current-password"
            placeholder="Enter your password"
          />

          {error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-zinc-900 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <AuthDivider />
        <GoogleSignInButton text="signin_with" />

        <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
          Need an account?{" "}
          <Link
            href="/signup"
            className="font-medium text-zinc-900 hover:underline dark:text-zinc-200"
          >
            Sign up
          </Link>
        </p>
      </AuthCard>
    </div>
  );
}
