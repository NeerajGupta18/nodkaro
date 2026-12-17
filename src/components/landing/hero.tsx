"use client";
import { ArrowRight, Check, Hand, RotateCcw } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { formatRupees } from "@/lib/money";
import { cn } from "@/lib/utils";
import { PINS, type PinStatus } from "./pins";

const SiteScene = dynamic(() => import("./site-scene"), {
  ssr: false,
  loading: () => <div className="grid size-full place-items-center"><div className="size-40 animate-pulse rounded-full bg-amber-500/10" /></div>,
});

const initial = () => Object.fromEntries(PINS.map((p) => [p.id, "sent" as PinStatus]));

export function Hero() {
  const [status, setStatus] = useState<Record<string, PinStatus>>(initial);
  const [active, setActive] = useState<string>(PINS[0]!.id);
  const pin = PINS.find((p) => p.id === active)!;
  const approved = PINS.filter((p) => status[p.id] === "approved");
  const approvedTotal = approved.reduce((s, p) => s + p.amountPaise, 0);

  return (
    <section className="relative overflow-hidden bg-stone-950 text-white">
      <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      <div className="absolute -top-40 left-1/2 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-amber-600/20 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pt-28 pb-16 lg:grid-cols-[1fr_1.1fr] lg:pt-32 lg:pb-24">
        <div className="space-y-6">
          <p className="motion-safe:animate-fade-up inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-sm text-amber-300">
            For contractors and interior designers
          </p>
          <h1 className="motion-safe:animate-fade-up text-4xl font-bold tracking-tight [animation-delay:80ms] sm:text-6xl">
            Extra work, <span className="bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent">approved</span> before it starts.
          </h1>
          <p className="motion-safe:animate-fade-up max-w-lg text-lg text-stone-300 [animation-delay:160ms]">
            Turn a client&apos;s WhatsApp message into a priced change order, send a private link, and get a time-stamped nod before anyone picks up a tool.
          </p>
          <div className="motion-safe:animate-fade-up flex flex-wrap gap-3 [animation-delay:240ms]">
            <Button asChild size="lg"><Link href="/login">Start free <ArrowRight size={18} /></Link></Button>
            <Button asChild size="lg" variant="outline" className="border-stone-700 bg-transparent text-white hover:bg-stone-800"><a href="#how">See how it works</a></Button>
          </div>
          <ul className="motion-safe:animate-fade-up flex flex-wrap gap-x-5 gap-y-2 text-sm text-stone-400 [animation-delay:320ms]">
            {["No app needed for clients", "English and Hinglish", "Prices from your own rate list"].map((t) => (
              <li key={t} className="flex items-center gap-1.5"><Check size={15} className="text-emerald-400" />{t}</li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <div className="relative h-[380px] sm:h-[460px]" aria-label="Interactive 3D construction site. Select a pin to see a change.">
            <SiteScene status={status} active={active} onSelect={setActive} />
          </div>
          <p className="pointer-events-none absolute top-2 left-2 flex items-center gap-1.5 rounded-full bg-stone-900/80 px-3 py-1 text-xs text-stone-300 backdrop-blur">
            <Hand size={13} /> <span className="pointer-coarse:hidden">Drag to rotate · </span>tap a pin
          </p>
          <div className="absolute top-2 right-2 rounded-xl border border-stone-700 bg-stone-900/80 px-3 py-2 text-right backdrop-blur">
            <p className="text-[11px] tracking-wide text-stone-400 uppercase">Approved extras</p>
            <p key={approvedTotal} className="motion-safe:animate-pop font-semibold text-emerald-400">{formatRupees(approvedTotal)}</p>
          </div>

          <div className="relative mx-auto -mt-6 max-w-sm rounded-2xl border border-stone-700 bg-stone-900/90 p-4 shadow-2xl backdrop-blur sm:absolute sm:bottom-4 sm:left-4 sm:mt-0 sm:w-72">
            <div className="mb-3 flex gap-1.5" role="tablist" aria-label="Demo changes">
              {PINS.map((p) => (
                <button key={p.id} role="tab" aria-selected={p.id === active} onClick={() => setActive(p.id)}
                  className={cn("flex-1 rounded-md py-1 text-xs font-medium transition", p.id === active ? "bg-stone-700 text-white" : "text-stone-400 hover:bg-stone-800")}>
                  #{p.number}
                </button>
              ))}
            </div>
            <p className="text-xs text-stone-400">Change #{pin.number} · {pin.detail}</p>
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-semibold">{pin.label}</p>
              <p className="font-semibold whitespace-nowrap">{formatRupees(pin.amountPaise)}</p>
            </div>
            {status[pin.id] === "approved" ? (
              <p className="motion-safe:animate-pop mt-3 flex items-center justify-center gap-2 rounded-lg bg-emerald-500/15 py-2 text-sm font-medium text-emerald-400">
                <Check size={16} /> Client approved
              </p>
            ) : (
              <Button variant="success" className="mt-3 w-full" onClick={() => setStatus({ ...status, [pin.id]: "approved" })}>
                Approve as client
              </Button>
            )}
            {approved.length > 0 && (
              <button onClick={() => setStatus(initial())} className="mt-2 flex w-full items-center justify-center gap-1 text-xs text-stone-500 hover:text-stone-300">
                <RotateCcw size={12} /> Reset demo
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
