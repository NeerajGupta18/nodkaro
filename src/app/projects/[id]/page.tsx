"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { Card, Empty, ErrorText, Loading, StatusBadge } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { formatRupees } from "@/lib/money";
import { api, errorText, useLoad } from "@/lib/trpc";

function Project() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const project = useLoad(() => api.project.get.query({ id }), id);
  const changes = useLoad(() => api.change.list.query({ projectId: id }), id);
  const [error, setError] = useState("");
  const p = project.data;
  if (!p) return project.error ? <ErrorText>{project.error}</ErrorText> : <Loading />;

  async function remove() {
    if (!confirm("Delete this project and its drafts?")) return;
    try { await api.project.delete.mutate({ id }); router.replace("/dashboard"); }
    catch (e) { setError(errorText(e)); }
  }

  return (
    <>
      <div><h1 className="text-2xl font-bold">{p.name}</h1><p className="text-stone-600">{p.clientName}</p></div>
      <div className="grid gap-3 sm:grid-cols-3">
        {([["Contract", p.contractPaise], ["Approved extra work", p.approvedExtraPaise], ["Revised total", p.revisedTotalPaise]] as const).map(([label, value]) => (
          <Card key={label}><p className="text-sm text-stone-500">{label}</p><p className="text-xl font-semibold">{formatRupees(value)}</p></Card>
        ))}
      </div>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Changes</h2>
        <Button asChild><Link href={`/projects/${id}/new`}>New change</Link></Button>
      </div>
      {!changes.data ? <Loading /> : changes.data.length === 0 ? <Empty>No changes yet. Add the next thing your client asks for.</Empty> : (
        <div className="space-y-2">
          {changes.data.map((c) => (
            <Link key={c.id} href={`/changes/${c.id}`} className="block">
              <Card className="flex items-center justify-between gap-3 hover:border-amber-400"><span>#{c.number} {c.title}</span><StatusBadge status={c.status} /></Card>
            </Link>
          ))}
        </div>
      )}
      <ErrorText>{error}</ErrorText>
      <Button variant="ghost" size="sm" className="text-red-700" onClick={remove}>Delete project</Button>
    </>
  );
}

export default function Page() { return <Shell><Project /></Shell>; }
