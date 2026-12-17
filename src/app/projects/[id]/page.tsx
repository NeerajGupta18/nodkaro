"use client";
import { ChevronRight, FilePlus2, Plus } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { Card, Empty, ErrorText, Loading, StatusBadge } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { PageHeader, Stat } from "@/components/ui/page-header";
import { formatRupees } from "@/lib/money";
import { api, errorText, useLoad } from "@/lib/trpc";
import { formatDate } from "@/lib/utils";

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
      <PageHeader
        eyebrow={<Link href="/dashboard" className="hover:text-amber-700">Projects</Link>}
        title={p.name}
        description={`Client: ${p.clientName}`}
        action={<Button asChild><Link href={`/projects/${id}/new`}><Plus size={16} /> New change</Link></Button>}
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Contract" value={formatRupees(p.contractPaise)} />
        <Stat label="Approved extra work" value={`+${formatRupees(p.approvedExtraPaise)}`} tone="green" />
        <Stat label="Revised total" value={formatRupees(p.revisedTotalPaise)} tone="amber" />
      </div>

      <h2 className="text-lg font-semibold">Changes</h2>
      {!changes.data ? <Loading /> : changes.data.length === 0 ? (
        <Empty icon={<FilePlus2 size={22} />}>No changes yet. Add the next thing your client asks for.</Empty>
      ) : (
        <Card className="divide-y divide-stone-100 p-0 sm:p-0">
          {changes.data.map((c) => (
            <Link key={c.id} href={`/changes/${c.id}`} className="group flex items-center gap-4 px-4 py-4 transition hover:bg-stone-50 sm:px-6">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-stone-100 text-sm font-semibold text-stone-600">#{c.number}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{c.title}</p>
                <p className="text-xs text-stone-500">{formatDate(c.decidedAt ?? c.sentAt ?? c.createdAt)}</p>
              </div>
              <span className="hidden font-medium sm:block">{formatRupees(c.totalPaise)}</span>
              <StatusBadge status={c.status} />
              <ChevronRight size={16} className="text-stone-400 transition group-hover:translate-x-0.5" />
            </Link>
          ))}
        </Card>
      )}
      <ErrorText>{error}</ErrorText>
      <Button variant="ghost" size="sm" className="text-red-700" onClick={remove}>Delete project</Button>
    </>
  );
}

export default function Page() { return <Shell><Project /></Shell>; }
