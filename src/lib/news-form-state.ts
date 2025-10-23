import type { MeasurementType, NewsScore } from "@/lib/news";

export type FormFieldName = "temperature" | "heartrate" | "respiratoryRate";

export const fieldOrder: FormFieldName[] = [
  "temperature",
  "heartrate",
  "respiratoryRate",
];

export const fieldToMeasurementType: Record<FormFieldName, MeasurementType> = {
  temperature: "TEMP",
  heartrate: "HR",
  respiratoryRate: "RR",
};

export const measurementTypeToField: Record<MeasurementType, FormFieldName> = {
  TEMP: "temperature",
  HR: "heartrate",
  RR: "respiratoryRate",
};

export type FieldErrors = Partial<Record<FormFieldName, string>>;
export type FieldValues = Partial<Record<FormFieldName, string>>;

export const emptyValues: Record<FormFieldName, string> = {
  temperature: "",
  heartrate: "",
  respiratoryRate: "",
};

export type NewsFormState = {
  status: "idle" | "error" | "success" | "reset";
  errors: FieldErrors;
  values: FieldValues;
  message?: string;
  result?: NewsScore;
};

export const initialFormState: NewsFormState = {
  status: "idle",
  errors: {},
  values: { ...emptyValues },
  message: undefined,
  result: undefined,
};
