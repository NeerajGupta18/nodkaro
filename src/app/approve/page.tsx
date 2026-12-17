"use client";
import { useEffect, useState, type FormEvent } from "react";
import { ItemsTable } from "@/components/items-table";
import { Logo } from "@/components/logo";
import { Card, ErrorText, Field, Input, Loading, StatusBadge, Textarea } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { api, errorText, useLoad } from "@/lib/trpc";
import { formatDate } from "@/lib/utils";

function Approval({ token }: { token: string }) {
  const { data, error, reload } = useLoad(() => api.approval.view.query({ token }), token);
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  if (!data) return error ? <ErrorText>This link is not valid or has expired. Ask your contractor for a new one.</ErrorText> : <Loading />;

  async function decide(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const decision = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") as "approved" | "rejected";
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try {
      await api.approval.decide.mutate({ token, decision, name: String(f.get("name")), note: String(f.get("note")) || undefined });
      reload();
    } catch (err) { setActionError(errorText(err)); }
    setBusy(false);
  }

  return (
    <>
      <div className="space-y-2">
        <p className="text-sm text-stone-500">{data.contractorName} · {data.projectName}</p>
        <h1 className="text-2xl font-bold tracking-tight">{data.title}</h1>
        <div className="flex flex-wrap items-center gap-2 text-sm text-stone-600"><StatusBadge status={data.status} /> Change #{data.number} for {data.clientName}</div>
      </div>
      <Card><ItemsTable items={data.items} totalPaise={data.totalPaise} /></Card>
      {data.status === "sent" ? (
        <Card>
          <form onSubmit={decide} className="space-y-3">
            <Field label="Your name"><Input name="name" required maxLength={120} autoComplete="name" /></Field>
            <Field label="Note (optional)"><Textarea name="note" rows={2} maxLength={500} /></Field>
            <p className="text-xs text-stone-500">Your name, decision, note and the time are saved and shared with {data.contractorName}. Link expires {data.expiresAt ? formatDate(data.expiresAt) : "soon"}.</p>
            <ErrorText>{actionError}</ErrorText>
            <div className="grid grid-cols-2 gap-2">
              <Button size="lg" variant="success" value="approved" disabled={busy}>Approve</Button>
              <Button size="lg" variant="outline" value="rejected" disabled={busy}>Reject</Button>
            </div>
          </form>
        </Card>
      ) : (
        <Card className={`motion-safe:animate-pop flex flex-col items-center gap-2 text-center ${data.status === "approved" ? "border-emerald-200 bg-emerald-50" : "border-red-200 bg-red-50"}`}>
          <span className={`grid size-14 place-items-center rounded-full text-white ${data.status === "approved" ? "bg-emerald-500" : "bg-red-500"}`}>
            <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d={data.status === "approved" ? "M5 12.5l4.5 4.5L19 7.5" : "M7 7l10 10M17 7L7 17"} strokeDasharray="40" className="motion-safe:animate-draw" />
            </svg>
          </span>
          <p className="text-lg font-semibold">{data.status === "approved" ? "Approved" : "Rejected"} by {data.decidedByName}</p>
          {data.decidedAt && <p className="text-sm text-stone-600">{formatDate(data.decidedAt)}</p>}
          <p className="text-xs text-stone-500">{data.contractorName} can see your decision in NodKaro. You can close this page.</p>
        </Card>
      )}
    </>
  );
}

export default function Page() {
  const [token, setToken] = useState<string>();
  useEffect(() => {
    const read = () => setToken(location.hash.slice(1));
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  return (
    <main className="mx-auto max-w-lg space-y-5 px-4 py-6">
      <Logo className="text-base [&>svg]:size-6" />
      {token === undefined ? <Loading /> : <Approval key={token} token={token} />}
    </main>
  );
}
