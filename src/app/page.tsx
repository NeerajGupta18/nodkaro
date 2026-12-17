import Link from "next/link";
import { Card } from "@/components/ui";
import { Button } from "@/components/ui/button";

const steps = [
  ["Client asks for a change", "New tiles, an extra wall, two more power points."],
  ["You price it", "Build it from your own rate list."],
  ["Client gives a nod", "They approve or reject on a private link. No account needed."],
];

export default function Home() {
  return (
    <main className="mx-auto max-w-4xl space-y-10 px-4 py-12">
      <section className="space-y-4 text-center">
        <p className="font-bold text-amber-700">NodKaro</p>
        <h1 className="text-3xl font-bold sm:text-5xl">Extra work, approved before it starts.</h1>
        <p className="text-stone-600">Site changes, priced and approved for construction and interior projects.</p>
        <Button asChild size="lg"><Link href="/login">Get started</Link></Button>
      </section>
      <section className="grid gap-4 sm:grid-cols-3">
        {steps.map(([title, text], i) => (
          <Card key={title}><p className="text-sm font-semibold text-amber-700">Step {i + 1}</p><h2 className="font-semibold">{title}</h2><p className="text-sm text-stone-600">{text}</p></Card>
        ))}
      </section>
      <p className="text-center text-sm text-stone-500"><Link href="/privacy" className="underline">Privacy and security</Link></p>
    </main>
  );
}
