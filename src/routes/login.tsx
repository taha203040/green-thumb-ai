import { createFileRoute } from "@tanstack/react-router";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { LoginForm } from "@/components/auth/LoginForm";

export const Route = createFileRoute("/login")({
  component: LoginPage,
  head: () => ({
    meta: [
      { title: "Sign in · AgriSense AI" },
      { name: "description", content: "Sign in to your AgriSense AI account." },
    ],
  }),
});

function LoginPage() {
  return (
    <AuthLayout title="Sign in" subtitle="Enter your credentials to access your account">
      <LoginForm />
    </AuthLayout>
  );
}
