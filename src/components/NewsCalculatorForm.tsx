"use client";

import { useActionState } from "react";

import { submitNewsScore } from "@/app/actions";
import { initialFormState, type FormFieldName } from "@/lib/news-form-state";

type Field = {
  name: FormFieldName;
  label: string;
  helper: string;
  step?: string;
  inputMode?: "decimal" | "numeric";
};

const fields: Field[] = [
  {
    name: "temperature",
    label: "Body temperature",
    helper: "Degrees celcius",
    step: "1",
    inputMode: "numeric",
  },
  {
    name: "heartrate",
    label: "Heartrate",
    helper: "Beats per minute",
    inputMode: "numeric",
  },
  {
    name: "respiratoryRate",
    label: "Respiratory rate",
    helper: "Breaths per minute",
    inputMode: "numeric",
  },
];

const inputBaseClass =
  "h-[41px] w-full rounded-md border bg-[#FAF6FF] px-[24px] py-[10px] text-zinc-900 focus:outline-none focus:ring-2";

const errorClass = "border-[#DC2626] focus:ring-[#DC2626]";
const normalClass = "border-[#7424DA0D] focus:ring-[#7424DA]";

export function NewsCalculatorForm() {
  const [formState, formAction, isPending] = useActionState(
    submitNewsScore,
    initialFormState,
  );

  const showStatusMessage =
    Boolean(formState.message) &&
    (formState.status === "error" || formState.status === "reset");

  return (
    <form className="space-y-[40px]" action={formAction} noValidate>
      <h1 className="text-[22px] font-semibold tracking-tight">NEWS score calculator</h1>

      {fields.map((field) => {
        const error = formState.errors[field.name];
        const describedBy = `${field.name}-help`;
        const errorId = `${field.name}-error`;

        return (
          <div key={field.name} className="w-full max-w-[404px] space-y-[12px]">
            <div className="space-y-2">
              <label
                htmlFor={field.name}
                className="block text-[16px] font-semibold leading-[130%]"
              >
                {field.label}
              </label>
              <p
                id={describedBy}
                className="text-[14px] leading-[100%] text-zinc-500"
              >
                {field.helper}
              </p>
            </div>
            <div className="space-y-2">
              <input
                key={`${field.name}-${formState.values[field.name] ?? ""}`}
                id={field.name}
                name={field.name}
                type="number"
                step={field.step}
                inputMode={field.inputMode}
                aria-describedby={
                  error ? `${describedBy} ${errorId}` : describedBy
                }
                aria-invalid={error ? "true" : "false"}
                defaultValue={formState.values[field.name] ?? ""}
                className={`${inputBaseClass} ${
                  error ? errorClass : normalClass
                }`}
              />
              {error ? (
                <p id={errorId} className="text-[13px] text-red-600">
                  {error}
                </p>
              ) : null}
            </div>
          </div>
        );
      })}

      <div className="flex w-full max-w-[340px] flex-col gap-3 sm:h-[40px] sm:flex-row sm:items-center sm:gap-[24px]">
        <button
          type="submit"
          name="intent"
          value="calculate"
          disabled={isPending}
          className="h-[40px] w-full rounded-[40px] bg-[#7424DA] px-4 py-2 text-sm font-medium text-white transition-colors hover:brightness-110 disabled:opacity-60 cursor-pointer sm:w-[201px]"
        >
          {isPending ? "Calculating…" : "Calculate NEWS score"}
        </button>
        <button
          type="submit"
          name="intent"
          value="reset"
          disabled={isPending}
          className="h-[40px] w-full rounded-[40px] bg-[#FAF6FF] px-4 py-2 text-sm font-medium text-zinc-700 cursor-pointer sm:w-[115px]"
        >
          Reset form
        </button>
      </div>

      {showStatusMessage ? (
        <p className="text-sm text-red-600" aria-live="polite">
          {formState.message}
        </p>
      ) : null}

      {formState.result ? (
        <div
          className="w-full max-w-[404px] rounded-[10px] border border-[#7424DA66] bg-[#FAF6FF] px-[16px] py-[16px]"
          aria-live="polite"
          role="status"
        >
          <p className="text-[20px] leading-[130%] text-[#351B44]">
            News score:{" "}
            <span className="font-semibold">{formState.result.score}</span>
          </p>
          {formState.result.message ? (
            <p className="pt-[8px] text-[14px] leading-[130%] text-[#351B44]">
              {formState.result.message}
            </p>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}

