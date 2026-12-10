/**
 * What the report form offers and gets back. No zod here: the form runs in
 * the browser on the gift's report page; ./schemas.ts checks the values on
 * the server.
 */
export const REPORT_REASONS = [
  "harassment",
  "spam",
  "scam",
  "inappropriate",
  "copyright",
  "malicious_link",
  "other",
] as const;

export type ReportState = { status?: "sent" | "invalid" | "rate-limited" | "not-found" | "error" };
