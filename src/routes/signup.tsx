import { createFileRoute } from "@tanstack/react-router";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { SignupForm } from "@/components/auth/SignupForm";

export const Route = createFileRoute("/signup")({
  component: SignupPage,
  head: () => ({
    meta: [
      { title: "Create account · AgriSense AI" },
      { name: "description", content: "Create your AgriSense AI account." },
    ],
  }),
});

function SignupPage() {
  return (
    <AuthLayout
      title="Create an account"
      subtitle="Enter your details to get started with AgriSense"
    >
      <SignupForm />
    </AuthLayout>
  );
}
