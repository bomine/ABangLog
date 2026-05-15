import type { CreateRecordInput, UpdateRecordInput } from "./schema";

export const RECORD_HEADERS = [
  "id",
  "createdAt",
  "updatedAt",
  "playedAt",
  "roomName",
  "brand",
  "branch",
  "area",
  "themeUrl",
  "genre",
  "players",
  "result",
  "limitMinutes",
  "elapsedMinutes",
  "hints",
  "difficulty",
  "fear",
  "activity",
  "lockRatio",
  "deviceRatio",
  "storyRating",
  "interiorRating",
  "puzzleRating",
  "satisfaction",
  "publicReview",
  "spoilerMemo",
  "tags",
  "isDeleted"
] as const;

export type RecordHeader = (typeof RECORD_HEADERS)[number];
export type EscapeRecord = Record<RecordHeader, string | number>;

const NUMERIC_FIELDS = new Set<RecordHeader>([
  "players",
  "limitMinutes",
  "elapsedMinutes",
  "hints",
  "difficulty",
  "fear",
  "activity",
  "lockRatio",
  "deviceRatio",
  "storyRating",
  "interiorRating",
  "puzzleRating",
  "satisfaction"
]);

export function rowToRecord(row: string[]): EscapeRecord {
  return RECORD_HEADERS.reduce((record, header, index) => {
    const value = row[index] ?? "";
    record[header] = NUMERIC_FIELDS.has(header) ? Number(value || 0) : value;
    return record;
  }, {} as EscapeRecord);
}

export function recordToRow(record: EscapeRecord) {
  return RECORD_HEADERS.map((header) => String(record[header] ?? ""));
}

export function createRecord(input: CreateRecordInput): EscapeRecord {
  const now = new Date().toISOString();

  return {
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
    ...input,
    isDeleted: "FALSE"
  };
}

export function mergeRecord(record: EscapeRecord, input: UpdateRecordInput): EscapeRecord {
  return {
    ...record,
    ...input,
    id: record.id,
    createdAt: record.createdAt,
    updatedAt: new Date().toISOString()
  };
}

export function publicRecord(record: EscapeRecord, isAdmin: boolean) {
  if (isAdmin) return record;
  const { spoilerMemo: _spoilerMemo, difficulty: _difficulty, ...safeRecord } = record;
  return safeRecord;
}

export function isDeleted(record: EscapeRecord) {
  return String(record.isDeleted).toUpperCase() === "TRUE";
}
