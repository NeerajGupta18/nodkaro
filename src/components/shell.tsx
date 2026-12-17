"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { Loading } from "./ui";
import { Button } from "./ui/button";

const nav = [["/dashboard", "Projects"], ["/rates", "Rate list"], ["/activity", "Activity"], ["/settings", "Settings"]] as const;

/** Frame for signed-in pages. The API enforces access; this only redirects visitors to sign in. */
export function Shell({ children }: { children: ReactNode }) {
  const { data, isPending } = authClient.useSession();
  const router = useRouter();
  const path = usePathname();
  useEffect(() => { if (!isPending && !data) router.replace("/login"); }, [isPending, data, router]);
  if (!data) return <main className="p-6"><Loading /></main>;

  return (
    <>
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <Link href="/dashboard" className="text-lg font-bold text-amber-700">NodKaro</Link>
          <nav className="flex gap-1 text-sm">
            {nav.map(([href, label]) => (
              <Link key={href} href={href} className={cn("rounded-md px-3 py-1.5", path.startsWith(href) ? "bg-amber-50 font-medium text-amber-800" : "text-stone-600 hover:bg-stone-100")}>{label}</Link>
            ))}
          </nav>
          <Button variant="ghost" size="sm" className="ml-auto" onClick={async () => { await authClient.signOut(); router.replace("/login"); }}>Sign out</Button>
        </div>
      </header>
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6">{children}</main>
    </>
  );
}
