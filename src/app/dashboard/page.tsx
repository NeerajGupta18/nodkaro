"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Shell } from "@/components/shell";
import { Card, Empty, ErrorText, Field, Input, Loading } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { formatRupees } from "@/lib/money";
import { api, errorText, useLoad } from "@/lib/trpc";
import { toPaise } from "@/lib/utils";

function Projects() {
  const { data, error, reload } = useLoad(() => api.project.list.query());
  const [open, setOpen] = useState(false);
  const [formError, setFormError] = useState("");

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      await api.project.create.mutate({
        name: String(f.get("name")), clientName: String(f.get("clientName")),
        clientPhone: String(f.get("clientPhone")) || undefined, contractPaise: toPaise(String(f.get("contract"))),
      });
      setOpen(false); setFormError(""); reload();
    } catch (err) { setFormError(errorText(err)); }
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Projects</h1>
        <Button onClick={() => setOpen(!open)}>{open ? "Close" : "New project"}</Button>
      </div>
      {open && (
        <Card>
          <form onSubmit={create} className="grid gap-3 sm:grid-cols-2">
            <Field label="Project name"><Input name="name" required placeholder="Flat 402 interior" /></Field>
            <Field label="Client name"><Input name="clientName" required /></Field>
            <Field label="Client phone (optional)"><Input name="clientPhone" inputMode="tel" maxLength={20} /></Field>
            <Field label="Agreed contract amount ₹"><Input name="contract" type="number" min="0" step="0.01" /></Field>
            <div className="space-y-2 sm:col-span-2"><ErrorText>{formError}</ErrorText><Button>Create project</Button></div>
          </form>
        </Card>
      )}
      <ErrorText>{error}</ErrorText>
      {!data ? !error && <Loading /> : data.length === 0 ? <Empty>
          No projects yet. Create your first one, or{" "}
          <button className="font-medium text-amber-700 underline" onClick={async () => { try { await api.account.loadSample.mutate(); reload(); } catch (e) { setFormError(errorText(e)); setOpen(true); } }}>try it with sample data</button>.
        </Empty> : (
        <div className="grid gap-3 sm:grid-cols-2">
          {data.map((p) => (
            <Link key={p.id} href={`/projects/${p.id}`}>
              <Card className="hover:border-amber-400">
                <h2 className="font-semibold">{p.name}</h2>
                <p className="text-sm text-stone-600">{p.clientName}</p>
                <p className="text-sm text-stone-500">Contract: {formatRupees(p.contractPaise)}</p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

export default function Page() { return <Shell><Projects /></Shell>; }
