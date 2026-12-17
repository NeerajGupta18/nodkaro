"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ChangeEditor } from "@/components/change-editor";
import { ItemsTable } from "@/components/items-table";
import { Shell } from "@/components/shell";
import { Card, ErrorText, Input, Loading, StatusBadge } from "@/components/ui";
import { PageHeader } from "@/components/ui/page-header";
import { cn } from "@/lib/utils";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, errorText, useLoad } from "@/lib/trpc";
import { formatDate } from "@/lib/utils";

function Timeline({ steps }: { steps: { label: string; at: Date | string | null; done: boolean; bad?: boolean }[] }) {
  return (
    <ol className="grid grid-cols-3 gap-2">
      {steps.map((s) => (
        <li key={s.label} className="space-y-1.5">
          <div className={cn("h-1.5 rounded-full", s.done ? (s.bad ? "bg-red-500" : "bg-emerald-500") : "bg-stone-200")} />
          <p className={cn("flex items-center gap-1 text-xs font-medium", s.done ? "text-stone-800" : "text-stone-400")}>
            {s.done && (s.bad ? <X size={12} /> : <Check size={12} />)}{s.label}
          </p>
          {s.done && s.at && <p className="hidden text-xs text-stone-500 sm:block">{formatDate(s.at)}</p>}
        </li>
      ))}
    </ol>
  );
}

function Change() {
  const { id } = useParams<{ id: string }>();
  const { data: change, error, reload } = useLoad(() => api.change.get.query({ id }), id);
  const project = useLoad(() => (change ? api.project.get.query({ id: change.projectId }) : Promise.resolve(undefined)), change?.projectId ?? "");
  const [link, setLink] = useState("");
  const [actionError, setActionError] = useState("");
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  if (!change) return error ? <ErrorText>{error}</ErrorText> : <Loading />;

  async function act(fn: () => Promise<void>) {
    setActionError("");
    try { await fn(); reload(); } catch (e) { setActionError(errorText(e)); }
  }
  const send = () => act(async () => {
    const { token } = await api.change.send.mutate({ id });
    // The token sits after "#", which browsers never send to a server.
    setLink(`${location.origin}/approve#${token}`);
    setCopied(false);
  });

  const phone = project.data?.clientPhone?.replace(/\D/g, "") ?? "";
  const whatsapp = `https://wa.me/${phone.length === 10 ? `91${phone}` : phone}?text=${encodeURIComponent(`Please review "${change.title}" and approve or reject it: ${link}`)}`;

  return (
    <>
      <PageHeader
        eyebrow={<Link href={`/projects/${change.projectId}`} className="hover:text-amber-700">← {project.data?.name ?? "Back to project"}</Link>}
        title={<span className="flex flex-wrap items-center gap-3">#{change.number} {change.title} <StatusBadge status={change.status} /></span>}
      />
      <Timeline steps={[
        { label: "Drafted", at: change.createdAt, done: true },
        { label: "Sent to client", at: change.sentAt, done: change.status !== "draft" },
        { label: change.status === "rejected" ? "Rejected" : "Approved", at: change.decidedAt, done: !!change.decidedAt, bad: change.status === "rejected" },
      ]} />

      {change.status === "draft" && editing ? (
        <ChangeEditor
          submitLabel="Save changes"
          initial={{ title: change.title, originalMessage: change.originalMessage ?? "", lines: change.items.map((i) => ({ description: i.description, unit: i.unit, quantity: String(i.quantity), rate: String(i.ratePaise / 100) })) }}
          onSubmit={async (values) => { await api.change.update.mutate({ ...values, id }); setEditing(false); reload(); }}
        />
      ) : (
        <Card><ItemsTable items={change.items} totalPaise={change.totalPaise} /></Card>
      )}

      {change.originalMessage && <Card><p className="text-sm font-medium">Original request</p><p className="text-sm whitespace-pre-wrap text-stone-600">{change.originalMessage}</p></Card>}

      {change.decidedAt && (
        <Card>
          <p className="font-medium">{change.status === "approved" ? "Approved" : "Rejected"} by {change.decidedByName}</p>
          <p className="text-sm text-stone-500">{formatDate(change.decidedAt)}</p>
          {change.clientNote && <p className="mt-2 text-sm">“{change.clientNote}”</p>}
        </Card>
      )}

      {link && (
        <Card className="space-y-3 border-amber-300 bg-amber-50">
          <p className="text-sm font-medium">Send this link to your client. It works for 7 days and is shown only now.</p>
          <Input readOnly value={link} aria-label="Approval link" onFocus={(e) => e.target.select()} />
          <div className="flex gap-2">
            <Button size="sm" onClick={async () => { await navigator.clipboard.writeText(link); setCopied(true); }}>{copied ? "Copied" : "Copy link"}</Button>
            <Button size="sm" variant="success" asChild><a href={whatsapp} target="_blank" rel="noreferrer">Share on WhatsApp</a></Button>
          </div>
        </Card>
      )}

      <ErrorText>{actionError}</ErrorText>
      <div className="flex flex-wrap gap-2">
        {change.status === "draft" && <><Button onClick={send}>Create approval link</Button><Button variant="outline" onClick={() => setEditing(!editing)}>{editing ? "Cancel editing" : "Edit"}</Button></>}
        {change.status === "sent" && <><Button onClick={send}>New link</Button><Button variant="outline" onClick={() => act(async () => { await api.change.withdraw.mutate({ id }); setLink(""); })}>Withdraw</Button><Button variant="ghost" onClick={reload}>Refresh status</Button></>}
      </div>
    </>
  );
}

export default function Page() { return <Shell><Change /></Shell>; }
