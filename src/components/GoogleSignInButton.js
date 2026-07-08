"use client";

import { GoogleLogin } from "@react-oauth/google";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";

export default function GoogleSignInButton({ text = "signin_with" }) {
  const router = useRouter();
  const { loginWithGoogle } = useAuth();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const handleSuccess = async (credentialResponse) => {
    if (submittingRef.current) {
      return;
    }

    submittingRef.current = true;
    setError("");
    setSubmitting(true);

    try {
      await loginWithGoogle(credentialResponse.credential);
      router.push("/profile");
    } catch (err) {
      setError(err.message || "Unable to sign in with Google");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) {
    return (
      <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
        Google sign-in is not configured.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex w-full justify-center">
        <GoogleLogin
          onSuccess={handleSuccess}
          onError={() => setError("Google sign-in was cancelled or failed")}
          ux_mode="popup"
          text={text}
          theme="outline"
          size="large"
          shape="pill"
          width="360"
        />
      </div>

      {submitting ? (
        <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
          Signing in with Google...
        </p>
      ) : null}

      {error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </p>
      ) : null}
    </div>
  );
}
