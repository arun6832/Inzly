import { z } from "zod";

const locationSchema = z.object({
  lat: z.number().finite().min(-90).max(90),
  lng: z.number().finite().min(-180).max(180),
  city: z.string().trim().min(1).max(120),
  geohash: z.string().trim().min(1).max(12),
}).strict();

/** Client-editable fields for a new problem. UID, status and timestamps are injected by the caller. */
export const problemCreateSchema = z.object({
  title: z.string().trim().min(1).max(240),
  description: z.string().trim().min(1).max(12000),
  category: z.string().trim().min(1).max(120),
  location: locationSchema,
}).strict();

/** A tolerant shape for fields the existing map adapter reads from older problem documents. */
export const legacyProblemReadShapeSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  category: z.string().optional(),
  sector: z.string().optional(),
  userId: z.string().optional(),
  creatorId: z.string().optional(),
  status: z.enum(["open", "solved"]).optional(),
  visibility: z.string().optional(),
  location: z.object({
    lat: z.number().finite().optional(),
    lng: z.number().finite().optional(),
    city: z.string().optional(),
  }).passthrough().optional(),
}).passthrough();

export type ProblemCreateInput = z.infer<typeof problemCreateSchema>;
