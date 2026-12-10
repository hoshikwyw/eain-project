import { z } from "zod";
import { REPORT_REASONS } from "./reasons";

export { REPORT_REASONS, type ReportState } from "./reasons";

export const reportSchema = z.object({
  reason: z.enum(REPORT_REASONS),
  details: z.string().trim().max(1000).default(""),
});
