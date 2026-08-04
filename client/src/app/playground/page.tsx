import AuthLayout from "@/layouts/AuthLayout";
import AuthCard from "@/components/auth/AuthCard";
import AuthDivider from "@/components/auth/AuthDivider";

export default function PlaygroundPage() {
  return (
    <AuthLayout>
      <AuthCard>
        <AuthDivider />
        Playground
      </AuthCard>
    </AuthLayout>
  );
}