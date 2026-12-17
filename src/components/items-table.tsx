import { formatRupees } from "@/lib/money";

type Item = { description: string; unit: string; quantity: number; ratePaise: number; amountPaise: number };

export function ItemsTable({ items, totalPaise }: { items: Item[]; totalPaise: number }) {
  return (
    <div className="divide-y divide-stone-100">
      {items.map((i, n) => (
        <div key={n} className="flex justify-between gap-4 py-2">
          <div><p>{i.description}</p><p className="text-sm text-stone-500">{i.quantity} {i.unit} × {formatRupees(i.ratePaise)}</p></div>
          <p className="font-medium whitespace-nowrap">{formatRupees(i.amountPaise)}</p>
        </div>
      ))}
      <div className="flex justify-between pt-3 text-lg font-semibold"><span>Total</span><span>{formatRupees(totalPaise)}</span></div>
    </div>
  );
}
