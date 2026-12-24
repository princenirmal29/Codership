"use client";

import { getApiErrorMessage } from "@/services/api-error";

import Link from "next/link";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { AuthService } from "@/services/auth.service";

import AuthLayout from "@/layouts/AuthLayout";
import AuthCard from "@/components/auth/AuthCard";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthDivider from "@/components/auth/AuthDivider";

import TextInput from "@/components/auth/TextInput";
import PasswordInput from "@/components/auth/PasswordInput";

import Checkbox from "@/components/ui/Checkbox";
import Button from "@/components/ui/Button";

export default function RegisterPage() {

  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (
    e: React.FormEvent<HTMLFormElement>,
  ) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await AuthService.signup({
        fullName,
        email,
        password,
      });

      router.push("/auth/login");
    } catch (error) {
      setError(getApiErrorMessage(error, "Registration failed"));
    } finally {
      setLoading(false);
    }
  };
  return (
    <AuthLayout>
      <AuthCard>
        <AuthHeader
          title="Create Account"
          subtitle="Start managing your projects today."
        />

        <form
          onSubmit={handleRegister}
          className="space-y-5"
        >
          <TextInput
            id="name"
            label="Full Name"
            placeholder="Enter your full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />

          <TextInput
            id="email"
            type="email"
            label="Email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <PasswordInput
            id="password"
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <PasswordInput
            id="confirmPassword"
            label="Confirm Password"
            placeholder="Confirm your password"
            value={confirmPassword}
            onChange={(e) =>
              setConfirmPassword(e.target.value)
            }
            required
          />

          <label className="flex items-start gap-3 text-sm text-neutral-700">
            <Checkbox />

            <span>
              I agree to the{" "}
              <Link
                href="/terms"
                className="font-medium text-primary hover:text-primary-hover"
              >
                Terms
              </Link>{" "}
              &{" "}
              <Link
                href="/privacy"
                className="font-medium text-primary hover:text-primary-hover"
              >
                Privacy Policy
              </Link>
            </span>
          </label>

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
              ? "Creating Account..."
              : "Create Account"}
          </Button>
        </form>

        <AuthDivider />

        <p className="text-center text-sm text-neutral-500">
          Already have an account?{" "}
          <Link
            href="/auth/login"
            className="font-medium text-primary hover:text-primary-hover"
          >
            Sign In
          </Link>
        </p>
      </AuthCard>
    </AuthLayout>
  );
}