import { z } from "zod";
import { normalizeTags, toNumber } from "./utils";

const emptyToUndefined = (value: unknown) => (value === "" ? undefined : value);
const stringField = z.preprocess((value) => String(value ?? "").trim(), z.string());
const optionalUrl = z.preprocess(
  emptyToUndefined,
  z.string().trim().url("정상 URL을 입력하세요.").optional().default("")
);
const numberField = (min: number, max?: number) =>
  z.preprocess((value) => toNumber(value, min), max ? z.number().min(min).max(max) : z.number().min(min));

const recordPayloadSchema = z.object({
  playedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "날짜는 yyyy-mm-dd 형식이어야 합니다."),
  roomName: stringField.pipe(z.string().min(1, "테마명은 필수입니다.")),
  brand: stringField.default(""),
  branch: stringField.default(""),
  area: stringField.default(""),
  themeUrl: optionalUrl,
  genre: stringField.default(""),
  players: numberField(1).default(2),
  result: z.enum(["SUCCESS", "FAIL"]).default("SUCCESS"),
  limitMinutes: numberField(1).default(60),
  elapsedMinutes: numberField(0).default(0),
  hints: numberField(0).default(0),
  difficulty: numberField(1, 5).default(3),
  fear: numberField(1, 5).default(1),
  activity: numberField(1, 5).default(3),
  lockRatio: numberField(0, 100).default(50),
  deviceRatio: numberField(0, 100).default(50),
  storyRating: numberField(1, 5).default(3),
  interiorRating: numberField(1, 5).default(3),
  puzzleRating: numberField(1, 5).default(3),
  satisfaction: numberField(1, 5).default(3),
  publicReview: stringField.default(""),
  spoilerMemo: stringField.default(""),
  tags: z.preprocess(normalizeTags, z.string()).default("")
});

export const createRecordSchema = recordPayloadSchema;
export const updateRecordSchema = recordPayloadSchema.partial().refine((value) => Object.keys(value).length > 0, {
  message: "수정할 값이 없습니다."
});

export const loginSchema = z.object({
  pin: z.string().regex(/^\d{1,6}$/, "PIN은 숫자 최대 6자리여야 합니다.")
});

export const listQuerySchema = z.object({
  q: z.string().optional().default(""),
  area: z.string().optional().default("ALL"),
  genre: z.string().optional().default("ALL"),
  sort: z.enum(["playedAt", "satisfaction", "difficulty", "hints"]).optional().default("playedAt")
});

export type CreateRecordInput = z.infer<typeof createRecordSchema>;
export type UpdateRecordInput = z.infer<typeof updateRecordSchema>;
