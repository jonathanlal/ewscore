## Overview

A micro web application that calculates the NEWS (National Early Warning Score) from three vital-sign measurements—body temperature, heart rate, and respiratory rate. The UI mirrors the provided Figma design, while a Next.js server action performs validation and scoring entirely on the server.

## Stack

- Next.js 16 (App Router, React 19)
- Tailwind CSS v4 for styling
- Zod for schema validation
- Vitest for unit tests

## Why Server Actions?

- **Single round trip:** a form posts directly to the server action. Next.js issues a POST to a generated API endpoint and streams back the updated component state.
- **Shared types:** the same Zod schema parses raw `FormData`, ensuring the scoring logic only sees validated TEMP/HR/RR readings.
- **Targeted updates:** only the form component re-renders after submission; the rest of the page stays static.

## Running Locally

Requires Node.js ≥ 20.9 (22 LTS recommended).

```bash
nvm use 22       # or activate a compatible Node version manually
npm install
npm run dev
```

Visit `http://localhost:3000` and enter measurements to see the calculated NEWS score with its risk banner.

### Tests

```bash
npm run test -- --run
```

Vitest covers the official example, band boundaries, and basic validation failures. Module aliases mirror the app through `vitest.config.ts`.

## Architecture Notes

- **Shared schema:** `src/lib/news.ts` defines the measurement enum, scoring bands, Zod schema (`newsInputSchema`), and the `calculateNewsScore` helper. Risk thresholds are encoded as constants for easy auditing.
- **Server action:** `submitNewsScore` (in `src/app/actions.ts`) normalises `FormData`, validates via Zod, and returns structured state to the client using `useActionState`.
- **Client form:** `NewsCalculatorForm` renders uncontrolled inputs matching the Figma spec, announces errors through live regions, and displays the result banner.
- **Typed mappings:** `src/lib/news-form-state.ts` stores the field ↔ measurement relationships so both client and server stay aligned.
- **Testing:** `tests/news.spec.ts` exercises the scoring logic and validation pathways. The new `vitest.config.ts` exposes the `@/` alias to the test runner.
