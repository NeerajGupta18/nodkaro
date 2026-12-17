"use client";
import { useParams, useRouter } from "next/navigation";
import { ChangeEditor } from "@/components/change-editor";
import { Shell } from "@/components/shell";
import { PageHeader } from "@/components/ui/page-header";
import { api } from "@/lib/trpc";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  return (
    <Shell>
      <PageHeader title="New change" description="Paste what the client asked for, let AI draft it, then check every line." />
      <ChangeEditor submitLabel="Save draft" onSubmit={async (values) => {
        const created = await api.change.create.mutate({ ...values, projectId: id });
        router.replace(`/changes/${created.id}`);
      }} />
    </Shell>
  );
}
