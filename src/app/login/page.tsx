"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Card, ErrorText, Field, Input } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export default function Login() {
  const router = useRouter();
  const [signUp, setSignUp] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email"));
    const password = String(f.get("password"));
    const res = signUp
      ? await authClient.signUp.email({ email, password, name: String(f.get("name")) })
      : await authClient.signIn.email({ email, password });
    if (res.error) { setError(res.error.message ?? "Could not sign in"); setBusy(false); return; }
    router.replace("/dashboard");
  }

  return (
    <main className="mx-auto max-w-sm space-y-4 px-4 py-12">
      <h1 className="text-2xl font-bold"><Link href="/" className="text-amber-700">NodKaro</Link></h1>
      <Card>
        <form onSubmit={submit} className="space-y-3">
          <h2 className="font-semibold">{signUp ? "Create your business account" : "Sign in"}</h2>
          {signUp && <Field label="Business name"><Input name="name" required maxLength={120} autoComplete="organization" /></Field>}
          <Field label="Email"><Input name="email" type="email" required autoComplete="email" /></Field>
          <Field label="Password (8 characters or more)"><Input name="password" type="password" required minLength={8} autoComplete={signUp ? "new-password" : "current-password"} /></Field>
          <ErrorText>{error}</ErrorText>
          <Button className="w-full" disabled={busy}>{busy ? "Please wait…" : signUp ? "Create account" : "Sign in"}</Button>
        </form>
      </Card>
      <Button variant="ghost" className="w-full" onClick={() => { setSignUp(!signUp); setError(""); }}>
        {signUp ? "I already have an account" : "New here? Create an account"}
      </Button>
    </main>
  );
}
