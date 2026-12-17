"use client";
import { useState, type FormEvent } from "react";
import { Shell } from "@/components/shell";
import { PageHeader } from "@/components/ui/page-header";
import { Card, Empty, ErrorText, Input, Loading } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { formatRupees } from "@/lib/money";
import { api, errorText, useLoad } from "@/lib/trpc";
import { toPaise } from "@/lib/utils";

function Rates() {
  const { data, error, reload } = useLoad(() => api.rate.list.query());
  const [actionError, setActionError] = useState("");

  async function run(fn: () => Promise<unknown>) {
    try { await fn(); setActionError(""); reload(); } catch (e) { setActionError(errorText(e)); }
  }
  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    run(async () => {
      await api.rate.create.mutate({ name: String(f.get("name")), unit: String(f.get("unit")), ratePaise: toPaise(String(f.get("rate"))) });
      form.reset();
    });
  }

  return (
    <>
      <PageHeader title="Rate list" description="Your standard prices. AI drafts and the “Add from rate list” menu use them." />
      <Card>
        <form onSubmit={add} className="grid grid-cols-2 gap-2 sm:grid-cols-6">
          <Input name="name" required aria-label="Item" placeholder="Power point with wiring" className="col-span-2 sm:col-span-3" />
          <Input name="unit" required aria-label="Unit" placeholder="Unit (nos, sq ft)" />
          <Input name="rate" required aria-label="Rate in rupees" type="number" min="0" step="0.01" placeholder="Rate ₹" />
          <Button className="col-span-2 sm:col-span-1">Add</Button>
        </form>
      </Card>
      <ErrorText>{actionError || error}</ErrorText>
      {!data ? !error && <Loading /> : data.length === 0 ? <Empty>Add the items you charge for most often.</Empty> : (
        <Card className="divide-y divide-stone-100">
          {data.map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-3 py-2">
              <span>{r.name}</span>
              <span className="ml-auto text-sm whitespace-nowrap">{formatRupees(r.ratePaise)} / {r.unit}</span>
              <Button variant="ghost" size="sm" onClick={() => run(() => api.rate.delete.mutate({ id: r.id }))}>Remove</Button>
            </div>
          ))}
        </Card>
      )}
    </>
  );
}

export default function Page() { return <Shell><Rates /></Shell>; }
