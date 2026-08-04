import AuthLayout from "@/layouts/AuthLayout";
import AuthCard from "./AuthCard";

interface AuthContainerProps {
  children: React.ReactNode;
}

export default function AuthContainer({
  children,
}: AuthContainerProps) {
  return (
    <AuthLayout>
      <AuthCard>{children}</AuthCard>
    </AuthLayout>
  );
}