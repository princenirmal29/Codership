"use client";

import { getApiErrorMessage } from "@/services/api-error";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { AuthService } from "@/services/auth.service";

import AuthContainer from "@/components/auth/AuthContainer";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthDivider from "@/components/auth/AuthDivider";
import TextInput from "@/components/auth/TextInput";
import PasswordInput from "@/components/auth/PasswordInput";
import Checkbox from "@/components/ui/Checkbox";
import Button from "@/components/ui/Button";

export default function LoginPage() {
  const router = useRouter();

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

      await AuthService.login({
        email,
        password,
      });
      

      router.push("/dashboard");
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
          <label className="flex items-center gap-2 text-sm text-neutral-700">
            <Checkbox />
            <span>Remember me</span>
          </label>

          <Link
            href="/auth/forgot-password"
            className="text-sm font-medium text-primary hover:text-primary-hover"
          >
            Forgot Password?
          </Link>
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-500">
            {error}
          </p>
        )}

        <Button
          type="submit"
          fullWidth
        >
          {loading
            ? "Signing In..."
            : "Sign In"}
        </Button>
      </form>

      <AuthDivider />

      <p className="text-center text-sm text-neutral-500">
        Don't have an account?{" "}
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