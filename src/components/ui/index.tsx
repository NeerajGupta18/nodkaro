import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const field = "w-full rounded-lg border border-stone-300 bg-white px-3 text-sm shadow-xs transition placeholder:text-stone-400 focus:border-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-500/15";

export const Input = ({ className, ...p }: ComponentProps<"input">) => <input className={cn(field, "h-10", className)} {...p} />;
export const Textarea = ({ className, ...p }: ComponentProps<"textarea">) => <textarea className={cn(field, "py-2", className)} {...p} />;
export const Card = ({ className, ...p }: ComponentProps<"div">) => <div className={cn("rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-6", className)} {...p} />;

export const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="block space-y-1">
    <span className="text-sm font-medium text-stone-700">{label}</span>
    {children}
  </label>
);

const tones = { draft: "bg-stone-100 text-stone-700", sent: "bg-amber-100 text-amber-800", approved: "bg-emerald-100 text-emerald-800", rejected: "bg-red-100 text-red-800" };
const labels = { draft: "Draft", sent: "Awaiting client", approved: "Approved", rejected: "Rejected" };
const dots = { draft: "bg-stone-400", sent: "bg-amber-500 animate-pulse", approved: "bg-emerald-500", rejected: "bg-red-500" };
export const StatusBadge = ({ status }: { status: keyof typeof tones }) => (
  <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap", tones[status])}>
    <span className={cn("size-1.5 rounded-full", dots[status])} />{labels[status]}
  </span>
);

export const ErrorText = ({ children }: { children: ReactNode }) =>
  children ? <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{children}</p> : null;
export const Loading = () => (
  <div className="space-y-3" aria-label="Loading" role="status">
    {[0, 1, 2].map((i) => <div key={i} className="h-16 animate-pulse rounded-2xl bg-stone-200/70" />)}
  </div>
);
export const Empty = ({ children, icon }: { children: ReactNode; icon?: ReactNode }) => (
  <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-stone-300 bg-white/50 p-10 text-center text-sm text-stone-500">
    {icon && <span className="grid size-12 place-items-center rounded-2xl bg-amber-50 text-amber-700">{icon}</span>}
    <div>{children}</div>
  </div>
);
