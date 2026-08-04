import Link from "next/link";

import AuthContainer from "@/components/auth/AuthContainer";
import AuthHeader from "@/components/auth/AuthHeader";

import TextInput from "@/components/auth/TextInput";

import Button from "@/components/ui/Button";

export default function ForgotPasswordPage() {
  return (
    <AuthContainer>
        <AuthHeader
          title="Forgot Password"
          subtitle="Enter your email address and we'll send you a password reset link."
        />

        <form className="space-y-6">
          <TextInput
            id="email"
            type="email"
            label="Email"
            placeholder="Enter your email"
            required
          />

          <Button fullWidth>
            Send Reset Link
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