import Link from "next/link";

export default function NotFound() {
  return <main className="p-10 text-center"><h1 className="text-2xl font-bold">Page not found</h1><Link href="/dashboard" className="text-amber-700 underline">Go to your projects</Link></main>;
}
