import { describe, expect, it } from "vitest";

import {
  calculateNewsScore,
  newsInputSchema,
  scoreMeasurement,
} from "@/lib/news";

describe("NEWS scoring", () => {
  it("matches the specification example", () => {
    const payload = {
      measurements: [
        { type: "TEMP", value: 39 },
        { type: "HR", value: 43 },
        { type: "RR", value: 19 },
      ],
    } as const;

    const parsed = newsInputSchema.parse(payload);
    const result = calculateNewsScore(parsed);

    expect(result.score).toBe(2);
    expect(result.riskLevel).toBe("low");
    expect(result.details).toEqual([
      { type: "TEMP", score: 1 },
      { type: "HR", score: 1 },
      { type: "RR", score: 0 },
    ]);
  });

  it("scores measurement boundaries correctly", () => {
    expect(scoreMeasurement("TEMP", 35)).toBe(3);
    expect(scoreMeasurement("TEMP", 36)).toBe(1);
    expect(scoreMeasurement("TEMP", 38)).toBe(0);

    expect(scoreMeasurement("HR", 40)).toBe(3);
    expect(scoreMeasurement("HR", 50)).toBe(1);
    expect(scoreMeasurement("HR", 90)).toBe(0);

    expect(scoreMeasurement("RR", 8)).toBe(3);
    expect(scoreMeasurement("RR", 11)).toBe(1);
    expect(scoreMeasurement("RR", 20)).toBe(0);
  });

  it("rejects payloads missing a measurement", () => {
    const parsed = newsInputSchema.safeParse({
      measurements: [
        { type: "TEMP", value: 37 },
        { type: "HR", value: 70 },
      ],
    });

    expect(parsed.success).toBe(false);
    if (parsed.success) return;

    const missing = parsed.error.issues.find((issue) =>
      issue.message.includes("Missing measurement"),
    );

    const measurementType = (missing as typeof missing & {
      params?: { measurementType?: string };
    })?.params?.measurementType;

    expect(measurementType).toBe("RR");
  });

  it("rejects non-integer inputs", () => {
    const parsed = newsInputSchema.safeParse({
      measurements: [
        { type: "TEMP", value: "37.5" },
        { type: "HR", value: 70 },
        { type: "RR", value: 18 },
      ],
    });

    expect(parsed.success).toBe(false);
  });
});
