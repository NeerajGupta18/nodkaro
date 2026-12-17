"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Shell } from "@/components/shell";
import { PageHeader } from "@/components/ui/page-header";
import { Card, ErrorText, Input } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { api, errorText, useLoad } from "@/lib/trpc";
import { formatDate } from "@/lib/utils";

function Keys() {
  const { data, error, reload } = useLoad(() => api.key.list.query());
  const [created, setCreated] = useState("");
  const [actionError, setActionError] = useState("");

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      const { key } = await api.key.create.mutate({ name: String(new FormData(form).get("name")) });
      setCreated(key); form.reset(); reload();
    } catch (err) { setActionError(errorText(err)); }
  }

  return (
    <Card className="space-y-3">
      <h2 className="font-semibold">AI assistant access (MCP)</h2>
      <p className="text-sm text-stone-600">A read-only key lets an assistant such as Claude answer questions like “what is waiting for approval?”. What it reads is shared with that assistant.</p>
      <form onSubmit={add} className="flex gap-2"><Input name="name" required maxLength={60} placeholder="Key name, e.g. My laptop" aria-label="Key name" /><Button>Create key</Button></form>
      {created && <div className="space-y-1 rounded-md bg-amber-50 p-3 text-sm"><p className="font-medium">Copy this now. It is not shown again.</p><code className="block break-all">{created}</code><p className="break-all text-stone-600">Server URL: {location.origin}/api/mcp</p></div>}
      <ErrorText>{actionError || error}</ErrorText>
      {data?.map((k) => (
        <div key={k.id} className="flex items-center justify-between gap-3 border-t border-stone-100 pt-2 text-sm">
          <span>{k.name} <span className="text-stone-500">· {formatDate(k.createdAt)}</span></span>
          <Button variant="ghost" size="sm" onClick={async () => { await api.key.revoke.mutate({ id: k.id }); setCreated(""); reload(); }}>Revoke</Button>
        </div>
      ))}
    </Card>
  );
}

function Data() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function download() {
    try {
      const data = await api.account.export.query();
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
      Object.assign(document.createElement("a"), { href: url, download: "nodkaro-data.json" }).click();
      URL.revokeObjectURL(url);
    } catch (e) { setError(errorText(e)); }
  }
  async function remove() {
    if (!confirm("Permanently delete your account, projects, changes and client decisions? This cannot be undone. Download your data first.")) return;
    const res = await authClient.deleteUser({ password });
    if (res.error) return setError(res.error.message ?? "Could not delete the account");
    // A full load, so the signed-in frame does not redirect to sign-in first.
    location.assign("/");
  }

  return (
    <Card className="space-y-3">
      <h2 className="font-semibold">Your data</h2>
      <Button variant="outline" onClick={download}>Download my data</Button>
      <div className="space-y-2 border-t border-stone-100 pt-3">
        <p className="text-sm text-stone-600">To delete your account and everything in it, enter your password.</p>
        <div className="flex gap-2">
          <Input type="password" aria-label="Password to delete account" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <Button variant="danger" disabled={!password} onClick={remove}>Delete account</Button>
        </div>
        <ErrorText>{error}</ErrorText>
      </div>
      <Link href="/privacy" className="text-sm text-amber-700 underline">Privacy and security</Link>
    </Card>
  );
}

export default function Page() {
  return <Shell><PageHeader title="Settings" description="AI assistant access, your data and your account." /><Keys /><Data /></Shell>;
}
