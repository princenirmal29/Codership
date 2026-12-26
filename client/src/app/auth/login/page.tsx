"use client";

import { getApiErrorMessage } from "@/services/api-error";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { AuthService } from "@/services/auth.service";
import { useAuth } from "@/providers/AuthProvider";

import AuthContainer from "@/components/auth/AuthContainer";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthDivider from "@/components/auth/AuthDivider";
import TextInput from "@/components/auth/TextInput";
import PasswordInput from "@/components/auth/PasswordInput";
import Button from "@/components/ui/Button";

export default function LoginPage() {
  const router = useRouter();
  const { setAuthenticatedUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (
    e: React.FormEvent<HTMLFormElement>,
  ) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const { user } = await AuthService.login({
        email,
        password,
      });
      

      setAuthenticatedUser(user);
      router.replace("/dashboard");
    } catch (error) {
      setError(getApiErrorMessage(error, "Login failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContainer>
      <AuthHeader
        title="Welcome Back"
        subtitle="Sign in to continue to Codership."
      />

      <form
        onSubmit={handleLogin}
        className="space-y-5 pt-5"
      >
        <TextInput
          id="email"
          label="Email"
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          required
        />

        <PasswordInput
          id="password"
          label="Password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          required
        />

        <div className="flex items-center justify-between">

          <span className="text-xs text-neutral-500">Password recovery is not available yet.</span>
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-500">
            {error}
          </p>
        )}

        <Button
          type="submit"
          fullWidth
          disabled={loading}
        >
          {loading
            ? "Signing In..."
            : "Sign In"}
        </Button>
      </form>

      <AuthDivider />

      <p className="text-center text-sm text-neutral-500">
        Don&apos;t have an account?{" "}
        <Link
          href="/auth/register"
          className="font-medium text-primary hover:underline"
        >
          Create Account
        </Link>
      </p>
    </AuthContainer>
  );
}