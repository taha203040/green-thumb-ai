import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { DocumentUpload } from "@/components/DocumentUpload";

export const Route = createFileRoute("/upload")({
  component: UploadPage,
  head: () => ({
    meta: [
      { title: "Document Upload · AgriSense AI" },
      {
        name: "description",
        content:
          "Upload agronomy documents — soil, disease, water, crop health, and yield reports — for retrieval-augmented analysis.",
      },
    ],
  }),
});

function UploadPage() {
  return (
    <AppLayout
      title="Document Upload"
      subtitle="Ingest agronomy documents into the knowledge base"
    >
      <div className="p-6 md:p-8">
        <DocumentUpload />
      </div>
    </AppLayout>
  );
}
