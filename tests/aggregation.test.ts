import { describe, expect, it } from "vitest";
import { aggRoutes, controlRoutes } from "../lib/data";
import { DetailRow } from "../lib/types";

const rows: DetailRow[] = [
  { rc: "RC1", route: "R1", lateOrder: 0, oneC: 0, slShipment: 95, returnsKg: 100, fullReturnKg: 20, uniqueTT: 0, shippedKg: 1000, corrections: 0, strikethroughs: 0, productionFault: 0, logisticCuts: 0, week: "01", direction: "D1" },
  { rc: "RC1", route: "R1", lateOrder: 0, oneC: 0, slShipment: 94, returnsKg: 80, fullReturnKg: 10, uniqueTT: 0, shippedKg: 800, corrections: 0, strikethroughs: 0, productionFault: 0, logisticCuts: 0, week: "02", direction: "D1" },
  { rc: "RC1", route: "R2", lateOrder: 0, oneC: 0, slShipment: 96, returnsKg: 20, fullReturnKg: 5, uniqueTT: 0, shippedKg: 1200, corrections: 0, strikethroughs: 0, productionFault: 0, logisticCuts: 0, week: "02", direction: "D2" }
];

describe("aggregations", () => {
  it("aggRoutes sums shipped and returns correctly", () => {
    const result = aggRoutes(rows, { rc: "RC1", weeks: ["01", "02"] });
    const r1 = result.find((r) => r.route === "R1");
    expect(r1?.shippedKg).toBe(1800);
    expect(r1?.returnsKg).toBe(180);
    expect(r1?.weeksCount).toBe(2);
  });

  it("controlRoutes applies score and repeat week filter", () => {
    const result = controlRoutes(rows, { rc: "RC1" }, 2, { w1: 1, w2: 50, w3: 2 }, 2);
    expect(result).toHaveLength(1);
    expect(result[0].route).toBe("R1");
    expect(result[0].score).toBeGreaterThan(0);
  });
});
