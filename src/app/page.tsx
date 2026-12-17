import { ArrowRight, BadgeIndianRupee, Bot, Clock3, FileCheck2, History, KeyRound, Link2, Lock, MessageSquareText, ShieldCheck, Sparkles, Trash2, UserCheck } from "lucide-react";
import Link from "next/link";
import { AppDownload } from "@/components/landing/app-download";
import { Hero } from "@/components/landing/hero";
import { Phone3D } from "@/components/landing/phone-3d";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

const steps = [
  { icon: MessageSquareText, title: "Client asks on site", text: "“Bedroom mein do extra power points chahiye.” Paste the message as it came." },
  { icon: Sparkles, title: "AI drafts the change", text: "Lines, quantities and units, matched to your rate list. You check and edit." },
  { icon: Link2, title: "Send a private link", text: "Share on WhatsApp. Your client opens it on any phone, no account or app." },
  { icon: FileCheck2, title: "Get the nod, then build", text: "Approve or reject is saved with name and time. Your project total updates." },
];

const features = [
  { icon: BadgeIndianRupee, title: "Your rates, your prices", text: "AI never invents a price. Every amount comes from the rate list you control." },
  { icon: Sparkles, title: "Understands site language", text: "English, Hindi or Hinglish requests become clean, itemised change orders." },
  { icon: Clock3, title: "Links that expire", text: "Approval links last 7 days and can be answered once. Withdraw any time." },
  { icon: FileCheck2, title: "Revised totals, always", text: "Contract, approved extras and the revised total for every project at a glance." },
  { icon: History, title: "Full activity history", text: "Who created, sent, approved or rejected what, and exactly when." },
  { icon: Bot, title: "Ask your AI assistant", text: "Connect Claude or any MCP client with a read-only key: “What is awaiting approval?”" },
];

const security = [
  { icon: Lock, text: "Each business sees only its own projects, enforced on every request" },
  { icon: KeyRound, text: "Passwords hashed, sessions in secure cookies, sign-in rate limited" },
  { icon: ShieldCheck, text: "Only hashes of approval links and API keys are stored" },
  { icon: UserCheck, text: "Phone numbers and emails are removed before text reaches the AI" },
  { icon: Trash2, text: "Download all your data or delete your account in one place" },
];

export default function Home() {
  return (
    <div className="bg-stone-50">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-stone-950/70 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
          <Link href="/"><Logo dark /></Link>
          <nav className="hidden gap-6 text-sm text-stone-300 md:flex">
            <a href="#how" className="hover:text-white">How it works</a>
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#security" className="hover:text-white">Security</a>
            <a href="#app" className="hover:text-white">Get the app</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/login" className="px-3 text-sm text-stone-300 hover:text-white">Sign in</Link>
            <Button asChild size="sm"><Link href="/login">Get started</Link></Button>
          </div>
        </div>
      </header>

      <Hero />

      <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:py-28">
        <p className="text-sm font-semibold tracking-wide text-amber-700 uppercase">How it works</p>
        <h2 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">From a WhatsApp message to a signed-off change, in a few taps.</h2>
        <ol className="relative mt-12 grid gap-6 md:grid-cols-4">
          <div aria-hidden className="absolute top-6 right-[12%] left-[12%] hidden h-px bg-gradient-to-r from-amber-200 via-amber-400 to-emerald-400 md:block" />
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="relative">
              <span className="relative grid size-12 place-items-center rounded-2xl bg-white text-amber-700 shadow-sm ring-1 ring-stone-200"><Icon size={22} /></span>
              <p className="mt-4 text-xs font-semibold text-stone-500">STEP {i + 1}</p>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-stone-600">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-stone-200 bg-white">
        <div className="bg-grid-light">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 md:grid-cols-2">
            <div className="space-y-5">
              <p className="text-sm font-semibold tracking-wide text-amber-700 uppercase">For your client</p>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">One link. One tap. No “I never approved that”.</h2>
              <p className="text-stone-600">Your client sees exactly what is being added and what it costs, then approves or rejects on their phone. Both of you keep the same time-stamped record.</p>
              <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4">
                <p className="text-xs font-semibold text-stone-500">FROM THIS</p>
                <p className="mt-2 w-fit max-w-xs rounded-2xl rounded-tl-sm bg-emerald-100 px-3 py-2 text-sm">Sir, hall mein false ceiling bhi karwa do, aur bedroom mein 2 point extra 🙏</p>
                <p className="mt-4 text-xs font-semibold text-stone-500">TO THIS</p>
                <div className="mt-2 divide-y divide-stone-200 rounded-xl bg-white p-3 text-sm ring-1 ring-stone-200">
                  <div className="flex justify-between pb-2"><span>Gypsum false ceiling · 100 sq ft</span><span className="font-medium">₹9,500</span></div>
                  <div className="flex justify-between py-2"><span>Power point with wiring · 2 nos</span><span className="font-medium">₹1,700</span></div>
                  <div className="flex justify-between pt-2 font-semibold"><span>Total</span><span>₹11,200</span></div>
                </div>
              </div>
              <p className="text-sm text-stone-500">Drag the phone to turn it, and tap Approve.</p>
            </div>
            <Phone3D />
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:py-28">
        <p className="text-sm font-semibold tracking-wide text-amber-700 uppercase">Features</p>
        <h2 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">Built for how sites actually run.</h2>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="group rounded-2xl border border-stone-200 bg-white p-6 transition hover:-translate-y-1 hover:border-amber-300 hover:shadow-lg">
              <span className="grid size-10 place-items-center rounded-xl bg-amber-50 text-amber-700 transition group-hover:bg-amber-600 group-hover:text-white"><Icon size={20} /></span>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-stone-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="security" className="scroll-mt-16 bg-stone-950 text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 md:grid-cols-2">
          <div className="space-y-4">
            <p className="text-sm font-semibold tracking-wide text-amber-400 uppercase">Security and privacy</p>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Your business data stays yours.</h2>
            <p className="text-stone-400">Client names, prices and decisions are sensitive. NodKaro is built to keep them private and to give you control.</p>
            <Link href="/privacy" className="inline-flex items-center gap-1 text-sm text-amber-400 hover:text-amber-300">Read the privacy details <ArrowRight size={14} /></Link>
          </div>
          <ul className="space-y-3">
            {security.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 rounded-xl border border-stone-800 bg-stone-900 p-4 text-sm text-stone-300">
                <Icon size={18} className="mt-0.5 shrink-0 text-emerald-400" />{text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="pt-20"><AppDownload /></div>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500 to-amber-700 px-6 py-14 text-center text-white">
          <div className="bg-grid absolute inset-0 opacity-60" />
          <h2 className="relative text-3xl font-bold tracking-tight sm:text-4xl">Get the nod on your next site change.</h2>
          <p className="relative mt-3 text-amber-50">Set up your rate list, or start with sample data and try it in a minute.</p>
          <Button asChild size="lg" className="relative mt-6 bg-white text-amber-800 hover:bg-amber-50"><Link href="/login">Create your free account <ArrowRight size={18} /></Link></Button>
        </div>
      </section>

      <footer className="border-t border-stone-200">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-8 text-sm text-stone-500">
          <Logo className="text-base" />
          <span>Change approvals for construction and interior projects.</span>
          <nav className="ml-auto flex gap-4">
            <Link href="/privacy" className="hover:text-stone-800">Privacy</Link>
            <a href="https://github.com/NeerajGupta18/nodkaro" className="hover:text-stone-800">GitHub</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
