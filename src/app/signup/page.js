"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AuthCard from "@/components/AuthCard";
import AuthDivider from "@/components/AuthDivider";
import FormField from "@/components/FormField";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import { useAuth } from "@/context/AuthContext";

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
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
      await signup(form);
      router.push("/profile");
    } catch (err) {
      setError(err.message || "Unable to create account");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center px-6 py-16">
      <AuthCard
        title="Create your account"
        subtitle="Sign up to get an access token and start managing your profile."
      >
        <form className="space-y-5" onSubmit={handleSubmit}>
          <FormField
            id="name"
            label="Full name"
            value={form.name}
            onChange={handleChange("name")}
            required
            autoComplete="name"
            placeholder="John Doe"
          />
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
            id="phone"
            label="Phone"
            type="tel"
            value={form.phone}
            onChange={handleChange("phone")}
            required
            autoComplete="tel"
            placeholder="+1234567890"
          />
          <FormField
            id="password"
            label="Password"
            type="password"
            value={form.password}
            onChange={handleChange("password")}
            required
            autoComplete="new-password"
            placeholder="Enter a secure password"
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
            {submitting ? "Creating account..." : "Sign up"}
          </button>
        </form>

        <AuthDivider />
        <GoogleSignInButton text="signup_with" />

        <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-zinc-900 hover:underline dark:text-zinc-200"
          >
            Sign in
          </Link>
        </p>
      </AuthCard>
    </div>
  );
}
