import Link from "next/link";
import { Card } from "@/components/ui";

export const metadata = { title: "Privacy and security | NodKaro" };

const sections: [string, string[]][] = [
  ["What is stored", [
    "Your business name, email and password (the password only as a hash).",
    "Projects, client names, optional client phone numbers, your rate list and change orders.",
    "For a client decision: the name entered, the decision, any note and the time.",
    "Sign-in sessions, including IP address and browser type, and an activity history.",
  ]],
  ["How it is protected", [
    "Each business can read and change only its own records.",
    "Approval links are random, expire after 7 days and can be answered once. Only a hash is stored.",
    "Anyone holding an approval link can open it, so share it only with your client.",
  ]],
  ["Who else processes it", [
    "The hosting and database providers that run this app.",
    "Groq, only when you choose “Draft with AI”: the request text and your rate item names. Phone numbers and email addresses are removed first. Names or addresses typed in the text are not.",
    "An AI assistant you connect with a key can read your projects and changes.",
  ]],
  ["Your choices", [
    "Download all your data from Settings.",
    "Delete your account from Settings, which removes your business data.",
  ]],
];

export default function Privacy() {
  return (
    <main className="mx-auto max-w-2xl space-y-4 px-4 py-8">
      <Link href="/" className="font-bold text-amber-700">NodKaro</Link>
      <h1 className="text-2xl font-bold">Privacy and security</h1>
      <p className="text-sm text-stone-600">NodKaro is a student project and demo. Please do not enter sensitive information.</p>
      {sections.map(([title, points]) => (
        <Card key={title}><h2 className="font-semibold">{title}</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-stone-700">{points.map((p) => <li key={p}>{p}</li>)}</ul></Card>
      ))}
    </main>
  );
}
