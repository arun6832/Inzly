import { z } from "zod";

const optionalText = (max: number) => z.string().trim().max(max).optional();

export const notionTestCaseSchema = z.object({
  title: z.string().trim().min(1).max(200),
  feature: optionalText(100),
  description: optionalText(4000),
  steps: optionalText(8000),
  expected: optionalText(4000),
  status: optionalText(64),
  priority: optionalText(64),
  assigned: optionalText(200),
}).strict();

export const notionTestCaseBatchSchema = z.object({
  testCases: z.array(notionTestCaseSchema).min(1).max(100),
}).strict();

export type NotionTestCase = z.infer<typeof notionTestCaseSchema>;

export function extractNotionBearerToken(headerValue: string | null): string | null {
  if (!headerValue) return null;
  const match = headerValue.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || null;
}

export function getNotionSyncAllowedUids(value = process.env.NOTION_SYNC_ALLOWED_UIDS) {
  return (value ?? "")
    .split(",")
    .map((uid) => uid.trim())
    .filter(Boolean);
}

export function isNotionSyncUidAllowed(uid: string, allowlist = getNotionSyncAllowedUids()) {
  return allowlist.includes(uid);
}
