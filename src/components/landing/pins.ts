export type PinStatus = "sent" | "approved";
type Vec = [number, number, number];

/** Demo changes on the 3D site. Amounts follow the sample rate list. */
export const PINS: { id: string; number: number; label: string; detail: string; amountPaise: number; pin: Vec; block: Vec; size: Vec }[] = [
  { id: "ceiling", number: 1, label: "False ceiling in hall", detail: "100 sq ft × ₹95", amountPaise: 950_000, pin: [-1, 2.55, 0.4], block: [-1, 1.82, 0], size: [1.9, 0.1, 2.9] },
  { id: "points", number: 2, label: "2 extra power points", detail: "2 nos × ₹850", amountPaise: 170_000, pin: [1.55, 1.15, 1.75], block: [1.4, 0.55, 1.47], size: [0.5, 0.35, 0.08] },
  { id: "wall", number: 3, label: "Partition wall, 2nd floor", detail: "120 sq ft × ₹160", amountPaise: 1_920_000, pin: [0.9, 3.35, 0], block: [0.9, 2.5, 0], size: [0.14, 0.9, 2.6] },
];
