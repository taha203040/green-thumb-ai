import { createFileRoute } from "@tanstack/react-router";
import { LandingPage } from "@/components/LandingPage";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "AgriSense AI · Bio-Tech Crop Diagnostics & RAG Assistant" },
      {
        name: "description",
        content:
          "Detect leaf pathogens, diagnose plant health with spectral color extraction, and chat with authoritative agronomic guidance.",
      },
    ],
  }),
});

function Index() {
  return <LandingPage />;
}
