import { describe, expect, it } from "vitest";
import { redact, toDraft } from "../src/server/ai";

const rates = [{ id: "r1", name: "Power point with wiring", unit: "nos", ratePaise: 85_000 }];
const model = (items: unknown[]) => JSON.stringify({ title: "Power points", items });

describe("AI drafting", () => {
  it("takes prices only from the contractor's rate list", () => {
    const draft = toDraft(model([
      { description: "Power point", quantity: 2, unit: "piece", rateNumber: 1, ratePaise: 1 },
      { description: "False ceiling", quantity: 100, unit: "sq ft", rateNumber: null },
      { description: "Made-up match", quantity: 1, unit: "nos", rateNumber: 99 },
    ]), rates);
    expect(draft.items.map((i) => i.ratePaise)).toEqual([85_000, null, null]);
    expect(draft.items[0]!.unit).toBe("nos");
  });

  it("rejects output that does not fit the expected shape", () => {
    expect(() => toDraft(model([{ description: "x", quantity: -5, unit: "nos", rateNumber: 1 }]), rates)).toThrow();
    expect(() => toDraft("not json", rates)).toThrow();
  });

  it("removes phone numbers and emails before sending text out", () => {
    const out = redact("Call +91 98765 43210 or rao@example.test about 2 points");
    expect(out).not.toMatch(/98765|rao@/);
    expect(out).toContain("2 points");
  });
});
