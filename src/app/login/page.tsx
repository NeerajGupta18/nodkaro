"use client";
import { Check } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Logo } from "@/components/logo";
import { ErrorText, Field, Input } from "@/components/ui";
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
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-stone-950 p-12 text-white lg:flex lg:flex-col">
        <div className="bg-grid absolute inset-0" />
        <div className="absolute -bottom-40 -left-20 size-[500px] rounded-full bg-amber-600/25 blur-3xl" />
        <Link href="/" className="relative"><Logo dark /></Link>
        <div className="relative my-auto max-w-md space-y-6">
          <h2 className="text-4xl font-bold tracking-tight">Extra work, approved before it starts.</h2>
          <ul className="space-y-3 text-stone-300">
            {["Price site changes from your own rate list", "Clients approve on a private WhatsApp link", "Every decision saved with name and time"].map((t) => (
              <li key={t} className="flex items-center gap-3"><span className="grid size-6 place-items-center rounded-full bg-emerald-500/20 text-emerald-400"><Check size={14} /></span>{t}</li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-stone-500">Built for contractors and interior designers.</p>
      </aside>

      <main className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm space-y-6">
          <Link href="/" className="lg:hidden"><Logo /></Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{signUp ? "Create your business account" : "Welcome back"}</h1>
            <p className="text-sm text-stone-600">{signUp ? "Free to start. No card needed." : "Sign in to your projects."}</p>
          </div>
          <form onSubmit={submit} className="space-y-4">
            {signUp && <Field label="Business name"><Input name="name" required maxLength={120} autoComplete="organization" placeholder="Asha Interiors" /></Field>}
            <Field label="Email"><Input name="email" type="email" required autoComplete="email" /></Field>
            <Field label="Password (8 characters or more)"><Input name="password" type="password" required minLength={8} autoComplete={signUp ? "new-password" : "current-password"} /></Field>
            <ErrorText>{error}</ErrorText>
            <Button className="w-full" size="lg" disabled={busy}>{busy ? "Please wait…" : signUp ? "Create account" : "Sign in"}</Button>
          </form>
          <Button variant="ghost" className="w-full" onClick={() => { setSignUp(!signUp); setError(""); }}>
            {signUp ? "I already have an account" : "New here? Create an account"}
          </Button>
          <p className="text-center text-sm"><a href="/get-app/android" className="text-amber-700 underline">Download the Android app</a></p>
          <p className="text-center text-xs text-stone-500">By continuing you accept how we handle data, described in <Link href="/privacy" className="underline">Privacy</Link>.</p>
        </div>
      </main>
    </div>
  );
}
