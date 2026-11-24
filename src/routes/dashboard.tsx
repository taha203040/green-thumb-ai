import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { Dashboard } from "@/components/Dashboard";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
  head: () => ({
    meta: [
      { title: "Dashboard · AgriSense AI" },
      {
        name: "description",
        content:
          "Real-time crop telemetry, health alerts, water analytics, and recent AI agronomist chat activity.",
      },
    ],
  }),
});

function DashboardPage() {
  return (
    <AppLayout
      title="Dashboard"
      subtitle="Farm metrics, diagnostics telemetry, and AI consultations"
    >
      <Dashboard />
    </AppLayout>
  );
}
