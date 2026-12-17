"use client";
import { useEffect, useState, type FormEvent } from "react";
import { ItemsTable } from "@/components/items-table";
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
      <div>
        <p className="text-sm text-stone-500">{data.contractorName} · {data.projectName}</p>
        <div className="flex flex-wrap items-center gap-3"><h1 className="text-2xl font-bold">{data.title}</h1><StatusBadge status={data.status} /></div>
        <p className="text-sm text-stone-600">Extra work requested for {data.clientName}</p>
      </div>
      <Card><ItemsTable items={data.items} totalPaise={data.totalPaise} /></Card>
      {data.status === "sent" ? (
        <Card>
          <form onSubmit={decide} className="space-y-3">
            <Field label="Your name"><Input name="name" required maxLength={120} autoComplete="name" /></Field>
            <Field label="Note (optional)"><Textarea name="note" rows={2} maxLength={500} /></Field>
            <p className="text-xs text-stone-500">Your name, decision, note and the time are saved and shared with {data.contractorName}.</p>
            <ErrorText>{actionError}</ErrorText>
            <div className="grid grid-cols-2 gap-2">
              <Button size="lg" variant="success" value="approved" disabled={busy}>Approve</Button>
              <Button size="lg" variant="outline" value="rejected" disabled={busy}>Reject</Button>
            </div>
          </form>
        </Card>
      ) : (
        <Card><p className="font-medium">{data.status === "approved" ? "Approved" : "Rejected"} by {data.decidedByName}</p>{data.decidedAt && <p className="text-sm text-stone-500">{formatDate(data.decidedAt)}</p>}</Card>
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
    <main className="mx-auto max-w-lg space-y-4 px-4 py-6">
      <p className="font-bold text-amber-700">NodKaro</p>
      {token === undefined ? <Loading /> : <Approval key={token} token={token} />}
    </main>
  );
}
