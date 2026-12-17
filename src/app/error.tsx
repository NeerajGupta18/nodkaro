"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="p-10 text-center"><h1 className="text-2xl font-bold">Something went wrong</h1><button className="text-amber-700 underline" onClick={reset}>Try again</button></main>;
}
