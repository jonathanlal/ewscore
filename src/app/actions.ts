"use server";

import type { ZodIssue } from "zod";

import {
  calculateNewsScore,
  newsInputSchema,
  type MeasurementType,
} from "@/lib/news";
import {
  emptyValues,
  fieldOrder,
  fieldToMeasurementType,
  initialFormState,
  measurementTypeToField,
  type FieldErrors,
  type FieldValues,
  type NewsFormState,
  type FormFieldName,
} from "@/lib/news-form-state";

function toStringValue(value: FormDataEntryValue | null): string {
  if (typeof value === "string") return value;
  return "";
}

function mapIssuesToFieldErrors(issues: ZodIssue[]): FieldErrors {
  const errors: FieldErrors = {};

  const assignError = (field: FormFieldName | undefined, message: string) => {
    if (!field || errors[field]) return;
    errors[field] = message;
  };

  for (const issue of issues) {
    const path = issue.path;
    let field: FormFieldName | undefined;

    if (
      path.length >= 2 &&
      path[0] === "measurements" &&
      typeof path[1] === "number"
    ) {
      field = fieldOrder[path[1]];
    } else if (path.length >= 1 && typeof path[0] === "number") {
      field = fieldOrder[path[0]];
    } else if (path.length >= 1 && typeof path[0] === "string") {
      field = measurementTypeToField[path[0] as MeasurementType];
    }

    if (!field) {
      const typeFromParams = (issue as ZodIssue & {
        params?: { measurementType?: MeasurementType };
      }).params?.measurementType;

      if (typeFromParams) {
        field = measurementTypeToField[typeFromParams];
      } else {
        const match = issue.message.match(/(TEMP|HR|RR)/);
        if (match) {
          field = measurementTypeToField[match[1] as MeasurementType];
        }
      }
    }

    assignError(field, issue.message);
  }

  return errors;
}

export async function submitNewsScore(
  _prevState: NewsFormState,
  formData: FormData
): Promise<NewsFormState> {
  const intent = toStringValue(formData.get("intent")) || "calculate";

  if (intent === "reset") {
    return {
      ...initialFormState,
      values: { ...emptyValues },
      status: "reset",
      message: "Form reset",
    };
  }

  const rawFormValues: FieldValues = { ...emptyValues };
  fieldOrder.forEach((field) => {
    rawFormValues[field] = toStringValue(formData.get(field));
  });

  const payload = {
    measurements: fieldOrder.map((field) => ({
      type: fieldToMeasurementType[field],
      value: rawFormValues[field],
    })),
  };

  const parsed = newsInputSchema.safeParse(payload);

  if (!parsed.success) {
    const errors = mapIssuesToFieldErrors(parsed.error.issues);

    return {
      status: "error",
      errors,
      values: rawFormValues,
      message: "Please fix the highlighted fields.",
    };
  }

  const result = calculateNewsScore(parsed.data);

  return {
    status: "success",
    errors: {},
    values: { ...emptyValues },
    result,
  };
}
