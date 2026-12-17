import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const field = "w-full rounded-md border border-stone-300 bg-white px-3 text-sm placeholder:text-stone-400 focus:outline-2 focus:outline-amber-600";

export const Input = ({ className, ...p }: ComponentProps<"input">) => <input className={cn(field, "h-10", className)} {...p} />;
export const Textarea = ({ className, ...p }: ComponentProps<"textarea">) => <textarea className={cn(field, "py-2", className)} {...p} />;
export const Card = ({ className, ...p }: ComponentProps<"div">) => <div className={cn("rounded-xl border border-stone-200 bg-white p-4 shadow-sm sm:p-6", className)} {...p} />;

export const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="block space-y-1">
    <span className="text-sm font-medium text-stone-700">{label}</span>
    {children}
  </label>
);

const tones = { draft: "bg-stone-100 text-stone-700", sent: "bg-amber-100 text-amber-800", approved: "bg-emerald-100 text-emerald-800", rejected: "bg-red-100 text-red-800" };
const labels = { draft: "Draft", sent: "Awaiting client", approved: "Approved", rejected: "Rejected" };
export const StatusBadge = ({ status }: { status: keyof typeof tones }) => (
  <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap", tones[status])}>{labels[status]}</span>
);

export const ErrorText = ({ children }: { children: ReactNode }) =>
  children ? <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{children}</p> : null;
export const Loading = () => <p className="animate-pulse text-sm text-stone-500">Loading…</p>;
export const Empty = ({ children }: { children: ReactNode }) => <p className="rounded-xl border border-dashed border-stone-300 p-6 text-center text-sm text-stone-500">{children}</p>;
