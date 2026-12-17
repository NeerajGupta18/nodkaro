"use client";
import { Activity, FolderKanban, LogOut, ReceiptIndianRupee, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { Loading } from "./ui";

const nav = [
  ["/dashboard", "Projects", FolderKanban],
  ["/rates", "Rate list", ReceiptIndianRupee],
  ["/activity", "Activity", Activity],
  ["/settings", "Settings", Settings],
] as const;

/** Frame for signed-in pages. The API enforces access; this only redirects visitors to sign in. */
export function Shell({ children }: { children: ReactNode }) {
  const { data, isPending } = authClient.useSession();
  const router = useRouter();
  const path = usePathname();
  useEffect(() => { if (!isPending && !data) router.replace("/login"); }, [isPending, data, router]);
  const active = (href: string) => path.startsWith(href) || (href === "/dashboard" && /^\/(projects|changes)/.test(path));

  return (
    <div className="min-h-screen md:flex">
      <aside className="sticky top-0 z-30 flex items-center gap-2 border-b border-stone-200 bg-white/90 px-3 py-2 backdrop-blur md:h-screen md:w-64 md:shrink-0 md:flex-col md:items-stretch md:gap-6 md:border-r md:border-b-0 md:px-4 md:py-6">
        <Link href="/dashboard" className="shrink-0 px-1"><Logo className="[&>span]:hidden md:[&>span]:inline" /></Link>
        <nav className="flex min-w-0 flex-1 gap-1 overflow-x-auto md:flex-none md:flex-col">
          {nav.map(([href, label, Icon]) => (
            <Link key={href} href={href} className={cn(
              "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm transition",
              active(href) ? "bg-amber-50 font-medium text-amber-800 ring-1 ring-amber-200" : "text-stone-600 hover:bg-stone-100 hover:text-stone-900",
            )}>
              <Icon size={17} className="hidden sm:block" />{label}
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2 md:mt-auto md:rounded-xl md:border md:border-stone-200 md:p-3">
          {data && (
            <div className="hidden min-w-0 flex-1 md:block">
              <p className="truncate text-sm font-medium">{data.user.name}</p>
              <p className="truncate text-xs text-stone-500">{data.user.email}</p>
            </div>
          )}
          <button aria-label="Sign out" title="Sign out" className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
            onClick={async () => { await authClient.signOut(); router.replace("/login"); }}>
            <LogOut size={17} />
          </button>
        </div>
      </aside>
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-6 md:px-10 md:py-10">
        {data ? children : <Loading />}
      </main>
    </div>
  );
}
