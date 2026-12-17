"use client";
import { ArrowRight, FolderKanban, Plus, X } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Shell } from "@/components/shell";
import { Card, Empty, ErrorText, Field, Input, Loading } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { PageHeader, Stat } from "@/components/ui/page-header";
import { formatRupees } from "@/lib/money";
import { api, errorText, useLoad } from "@/lib/trpc";
import { toPaise } from "@/lib/utils";

function Projects() {
  const { data, error, reload } = useLoad(() => api.project.list.query());
  const [open, setOpen] = useState(false);
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try {
      await api.project.create.mutate({
        name: String(f.get("name")), clientName: String(f.get("clientName")),
        clientPhone: String(f.get("clientPhone")) || undefined, contractPaise: toPaise(String(f.get("contract"))),
      });
      setOpen(false); setFormError(""); reload();
    } catch (err) { setFormError(errorText(err)); }
    setBusy(false);
  }
  async function sample() {
    try { await api.account.loadSample.mutate(); reload(); } catch (e) { setFormError(errorText(e)); setOpen(true); }
  }

  const pending = data?.reduce((n, p) => n + p.pendingCount, 0) ?? 0;
  const pendingValue = data?.reduce((n, p) => n + p.pendingPaise, 0) ?? 0;
  const approved = data?.reduce((n, p) => n + p.approvedExtraPaise, 0) ?? 0;

  return (
    <>
      <PageHeader title="Projects" description="Every site, its extra work and where each change stands."
        action={<Button onClick={() => setOpen(!open)}>{open ? <><X size={16} /> Close</> : <><Plus size={16} /> New project</>}</Button>} />

      {data && data.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Active projects" value={data.length} />
          <Stat label="Awaiting client" value={pending} hint={pending ? `${formatRupees(pendingValue)} waiting for a nod` : "Nothing pending"} tone="amber" />
          <Stat label="Approved extra work" value={formatRupees(approved)} hint="Across all projects" tone="green" />
        </div>
      )}

      {open && (
        <Card className="motion-safe:animate-fade-up">
          <form onSubmit={create} className="grid gap-4 sm:grid-cols-2">
            <Field label="Project name"><Input name="name" required placeholder="Flat 402 interior" /></Field>
            <Field label="Client name"><Input name="clientName" required /></Field>
            <Field label="Client phone (optional)"><Input name="clientPhone" inputMode="tel" maxLength={20} placeholder="For WhatsApp sharing" /></Field>
            <Field label="Agreed contract amount ₹"><Input name="contract" type="number" min="0" step="0.01" /></Field>
            <div className="space-y-2 sm:col-span-2"><ErrorText>{formError}</ErrorText><Button disabled={busy}>{busy ? "Creating…" : "Create project"}</Button></div>
          </form>
        </Card>
      )}
      <ErrorText>{error}</ErrorText>

      {!data ? !error && <Loading /> : data.length === 0 ? (
        <Empty icon={<FolderKanban size={22} />}>
          <p className="font-medium text-stone-800">No projects yet</p>
          <p>Create your first one, or{" "}
            <button className="font-medium text-amber-700 underline" onClick={sample}>try it with sample data</button>.
          </p>
        </Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {data.map((p) => {
            const share = p.contractPaise ? Math.min(100, (p.approvedExtraPaise / p.contractPaise) * 100) : 0;
            return (
              <Link key={p.id} href={`/projects/${p.id}`} className="group">
                <Card className="h-full space-y-4 transition group-hover:-translate-y-0.5 group-hover:border-amber-300 group-hover:shadow-md">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate font-semibold">{p.name}</h2>
                      <p className="text-sm text-stone-600">{p.clientName}</p>
                    </div>
                    {p.pendingCount > 0 && <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">{p.pendingCount} awaiting</span>}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><p className="text-xs text-stone-500">Contract</p><p className="font-medium">{formatRupees(p.contractPaise)}</p></div>
                    <div><p className="text-xs text-stone-500">Approved extras</p><p className="font-medium text-emerald-700">+{formatRupees(p.approvedExtraPaise)}</p></div>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-stone-100" title="Approved extras compared with the contract">
                    <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.max(share, p.approvedExtraPaise ? 2 : 0)}%` }} />
                  </div>
                  <p className="flex items-center justify-between text-xs text-stone-500">
                    {p.changeCount} {p.changeCount === 1 ? "change" : "changes"}
                    <ArrowRight size={14} className="transition group-hover:translate-x-0.5 group-hover:text-amber-700" />
                  </p>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}

export default function Page() { return <Shell><Projects /></Shell>; }
