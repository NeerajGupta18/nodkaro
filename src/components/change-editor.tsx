"use client";
import { Plus, Sparkles, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { formatRupees, lineAmountPaise } from "@/lib/money";
import { api, errorText, useLoad } from "@/lib/trpc";
import { toPaise } from "@/lib/utils";
import { Card, ErrorText, Field, Input, Textarea } from "./ui";
import { Button } from "./ui/button";

export type Line = { description: string; unit: string; quantity: string; rate: string };
export type ChangeValues = { title: string; originalMessage?: string; items: { description: string; unit: string; quantity: number; ratePaise: number }[] };
const blank: Line = { description: "", unit: "nos", quantity: "1", rate: "" };

export function ChangeEditor({ initial, submitLabel, onSubmit }: {
  initial?: { title: string; originalMessage: string; lines: Line[] };
  submitLabel: string;
  onSubmit: (values: ChangeValues) => Promise<void>;
}) {
  const rates = useLoad(() => api.rate.list.query());
  const [title, setTitle] = useState(initial?.title ?? "");
  const [message, setMessage] = useState(initial?.originalMessage ?? "");
  const [lines, setLines] = useState<Line[]>(initial?.lines ?? [blank]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [drafting, setDrafting] = useState(false);
  const [notes, setNotes] = useState<string[]>([]);

  async function draft() {
    setDrafting(true);
    setError("");
    try {
      const d = await api.ai.draft.mutate({ message });
      if (!title) setTitle(d.title);
      setLines(d.items.map((i) => ({ description: i.description, unit: i.unit, quantity: String(i.quantity), rate: i.ratePaise === null ? "" : String(i.ratePaise / 100) })));
      setNotes(d.items.map((i) => (i.matchedRate ? `Line matched to “${i.matchedRate}”` : `No rate found for “${i.description}”. Enter it yourself`)));
    } catch (err) { setError(errorText(err)); }
    setDrafting(false);
  }

  const set = (i: number, patch: Partial<Line>) => setLines((ls) => ls.map((l, n) => (n === i ? { ...l, ...patch } : l)));
  const total = lines.reduce((sum, l) => sum + lineAmountPaise(Number(l.quantity || 0), toPaise(l.rate)), 0);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (lines.some((l) => l.rate === "")) return setError("Enter a rate for every line");
    setBusy(true);
    try {
      await onSubmit({
        title,
        originalMessage: message || undefined,
        items: lines.map((l) => ({ description: l.description, unit: l.unit, quantity: Number(l.quantity), ratePaise: toPaise(l.rate) })),
      });
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Card className="space-y-2">
        <Field label="Client's request (English or Hinglish)">
          <Textarea rows={3} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Bedroom mein do extra power points chahiye" />
        </Field>
        <Button type="button" variant="outline" disabled={drafting || message.trim().length < 3} onClick={draft}><Sparkles size={16} /> {drafting ? "Drafting…" : "Draft with AI"}</Button>
        <p className="text-xs text-stone-500">The request and your rate item names are sent to Groq. Check every line: AI can be wrong.</p>
        {notes.length > 0 && <ul className="list-disc pl-5 text-sm text-stone-600">{notes.map((n, i) => <li key={i}>{n}</li>)}</ul>}
      </Card>
      <Card className="space-y-4">
        <Field label="Title"><Input required maxLength={150} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Extra power points in bedroom" /></Field>
        {lines.map((line, i) => (
          <div key={i} className="grid grid-cols-6 gap-2 border-t border-stone-100 pt-3 sm:grid-cols-12">
            <Input className="col-span-6 sm:col-span-5" required aria-label="Description" placeholder="Work or material" value={line.description} onChange={(e) => set(i, { description: e.target.value })} />
            <Input className="col-span-2 sm:col-span-2" required aria-label="Quantity" type="number" min="0.001" step="0.001" placeholder="Qty" value={line.quantity} onChange={(e) => set(i, { quantity: e.target.value })} />
            <Input className="col-span-2 sm:col-span-2" required aria-label="Unit" placeholder="Unit" value={line.unit} onChange={(e) => set(i, { unit: e.target.value })} />
            <Input className="col-span-2 sm:col-span-2" aria-label="Rate in rupees" type="number" min="0" step="0.01" placeholder="Rate ₹" value={line.rate} onChange={(e) => set(i, { rate: e.target.value })} />
            <Button type="button" variant="ghost" className="col-span-6 sm:col-span-1" aria-label="Remove line" disabled={lines.length === 1} onClick={() => setLines(lines.filter((_, n) => n !== i))}><Trash2 size={16} /></Button>
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => setLines([...lines, blank])}><Plus size={14} /> Add line</Button>
          {!!rates.data?.length && (
            <select aria-label="Add from rate list" className="h-8 rounded-md border border-stone-300 bg-white px-2 text-sm" value="" onChange={(e) => {
              const r = rates.data!.find((x) => x.id === e.target.value);
              if (!r) return;
              const line = { description: r.name, unit: r.unit, quantity: "1", rate: String(r.ratePaise / 100) };
              setLines((ls) => [...ls.filter((l) => l.description || l.rate), line]);
            }}>
              <option value="">Add from rate list…</option>
              {rates.data.map((r) => <option key={r.id} value={r.id}>{r.name} ({formatRupees(r.ratePaise)}/{r.unit})</option>)}
            </select>
          )}
          <p className="ml-auto text-lg font-semibold">{formatRupees(total)}</p>
        </div>
      </Card>
      <ErrorText>{error}</ErrorText>
      <Button disabled={busy}>{busy ? "Saving…" : submitLabel}</Button>
    </form>
  );
}
