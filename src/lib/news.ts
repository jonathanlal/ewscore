import { z } from "zod";

export type MeasurementType = "TEMP" | "HR" | "RR";

export type ScoreBand = {
  minExclusive: number;
  maxInclusive: number;
  score: number;
};

// NEWS scoring bands sourced from the simplified specification.
// Lower bounds are exclusive, upper bounds are inclusive.
const scoreTable: Record<MeasurementType, ScoreBand[]> = {
  TEMP: [
    { minExclusive: 31, maxInclusive: 35, score: 3 },
    { minExclusive: 35, maxInclusive: 36, score: 1 },
    { minExclusive: 36, maxInclusive: 38, score: 0 },
    { minExclusive: 38, maxInclusive: 39, score: 1 },
    { minExclusive: 39, maxInclusive: 42, score: 2 },
  ],
  HR: [
    { minExclusive: 25, maxInclusive: 40, score: 3 },
    { minExclusive: 40, maxInclusive: 50, score: 1 },
    { minExclusive: 50, maxInclusive: 90, score: 0 },
    { minExclusive: 90, maxInclusive: 110, score: 1 },
    { minExclusive: 110, maxInclusive: 130, score: 2 },
    { minExclusive: 130, maxInclusive: 220, score: 3 },
  ],
  RR: [
    { minExclusive: 3, maxInclusive: 8, score: 3 },
    { minExclusive: 8, maxInclusive: 11, score: 1 },
    { minExclusive: 11, maxInclusive: 20, score: 0 },
    { minExclusive: 20, maxInclusive: 24, score: 2 },
    { minExclusive: 24, maxInclusive: 60, score: 3 },
  ],
};

const measurementValue = z.preprocess(
  (value) => {
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (trimmed === "") return undefined;
      if (!/^\d+$/.test(trimmed)) {
        return value;
      }
      const parsed = Number(trimmed);
      return Number.isFinite(parsed) ? parsed : value;
    }

    if (typeof value === "number") {
      return value;
    }

    return value;
  },
  z
    .number({
      required_error: "Value is required",
      invalid_type_error: "Value must be an integer",
    })
    .int("Value must be an integer")
);

const measurementSchema = z.object({
  type: z.enum(["TEMP", "HR", "RR"], {
    required_error: "Measurement type is required",
    invalid_type_error: "Measurement type is invalid",
  }),
  value: measurementValue,
});

export const newsInputSchema = z.object({
  measurements: z
    .array(measurementSchema)
    .length(3, "All three measurements are required")
    .superRefine((measurements, ctx) => {
      const seen = new Map<MeasurementType, number>();

      measurements.forEach((measurement, index) => {
        const type = measurement.type as MeasurementType;

        if (seen.has(type)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Duplicate measurement for ${type}`,
            path: [index, "type"],
          });
        } else {
          seen.set(type, index);
        }

        const score = scoreMeasurement(type, measurement.value);
        if (score === undefined) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `${type} value must be within the specified range`,
            path: [index, "value"],
          });
        }
      });

      (Object.keys(scoreTable) as MeasurementType[]).forEach((type) => {
        if (!seen.has(type)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Missing measurement for ${type}`,
            path: ["measurements"],
            params: { measurementType: type },
          });
        }
      });
    }),
});

export type Measurement = z.infer<typeof measurementSchema>;
export type NewsInput = z.infer<typeof newsInputSchema>;

export type NewsScore = {
  score: number;
  riskLevel: "low" | "medium" | "high";
  message: string;
  details: Array<{ type: MeasurementType; score: number }>;
};

const riskBands = [
  { minScore: 7, level: "high", message: "High clinical risk – escalate monitoring immediately." },
  { minScore: 5, level: "medium", message: "Medium clinical risk – consider increased monitoring." },
  { minScore: 0, level: "low", message: "Low clinical risk – continue routine observations." },
] as const;

export function scoreMeasurement(
  type: MeasurementType,
  value: number
): number | undefined {
  const band = scoreTable[type].find(
    ({ minExclusive, maxInclusive }) =>
      value > minExclusive && value <= maxInclusive
  );
  return band?.score;
}

export function calculateNewsScore(values: NewsInput): NewsScore {
  const details = values.measurements.map(({ type, value }) => {
    const measurementType = type as MeasurementType;
    const measurementScore = scoreMeasurement(measurementType, value);

    if (measurementScore === undefined) {
      throw new RangeError(`Invalid ${measurementType} value ${value} escaped validation.`);
    }

    return {
      type: measurementType,
      score: measurementScore,
    };
  });

  const score = details.reduce(
    (total, measurement) => total + measurement.score,
    0
  );

  const risk = riskBands.find(({ minScore }) => score >= minScore) ?? riskBands.at(-1)!;

  return {
    score,
    riskLevel: risk.level,
    message: risk.message,
    details,
  };
}
