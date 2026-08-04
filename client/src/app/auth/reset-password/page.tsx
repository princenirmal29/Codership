import Link from "next/link";

import AuthContainer from "@/components/auth/AuthContainer";
import AuthHeader from "@/components/auth/AuthHeader";

import PasswordInput from "@/components/auth/PasswordInput";

import Button from "@/components/ui/Button";

export default function ResetPasswordPage() {
  return (
    <AuthContainer>
        <AuthHeader
          title="Reset Password"
          subtitle="Create a new secure password."
        />

        <form className="space-y-6">
          <PasswordInput
            id="password"
            label="New Password"
            placeholder="Enter your new password"
            required
          />

          <PasswordInput
            id="confirmPassword"
            label="Confirm Password"
            placeholder="Confirm your new password"
            required
          />

          <Button fullWidth>
            Reset Password
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-neutral-500">
          Remember your password?{" "}
          <Link
            href="/auth/login"
            className="font-medium text-primary hover:text-primary-hover"
          >
            Back to Login
          </Link>
        </p>
      </AuthContainer>
  );
}