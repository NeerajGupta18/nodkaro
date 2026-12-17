"use client";
import { useParams, useRouter } from "next/navigation";
import { ChangeEditor } from "@/components/change-editor";
import { Shell } from "@/components/shell";
import { api } from "@/lib/trpc";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  return (
    <Shell>
      <h1 className="text-2xl font-bold">New change</h1>
      <ChangeEditor submitLabel="Save draft" onSubmit={async (values) => {
        const created = await api.change.create.mutate({ ...values, projectId: id });
        router.replace(`/changes/${created.id}`);
      }} />
    </Shell>
  );
}
