import "server-only";
import { getEnv } from "./env";
import { getSheetsClient } from "./sheets";
import { normalizeTags } from "./utils";

const DEFAULT_THEME_LIST_SPREADSHEET_ID = "1aPaLlU-rbkp1mgcy2JUPlh9dMPQUSPCHStnWdACe5Ig";

export type ThemeOption = {
  id: string;
  roomName: string;
  brand: string;
  branch: string;
  area: string;
  themeUrl: string;
  genre: string;
  tags: string;
};

const HEADER_ALIASES: Record<keyof Omit<ThemeOption, "id">, string[]> = {
  roomName: ["roomName", "themeName", "name", "테마명", "테마", "방이름", "방 이름"],
  brand: ["brand", "브랜드", "매장", "업체"],
  branch: ["branch", "지점", "매장명"],
  area: ["area", "지역", "동네", "위치"],
  themeUrl: ["themeUrl", "url", "link", "링크", "예약링크", "공식페이지", "예약 페이지"],
  genre: ["genre", "장르", "분류"],
  tags: ["tags", "tag", "태그", "키워드"]
};

export async function getThemes() {
  const env = getEnv();
  const spreadsheetId = env.THEME_LIST_SPREADSHEET_ID || DEFAULT_THEME_LIST_SPREADSHEET_ID;
  const { sheets } = await getSheetsClient(spreadsheetId);
  const spreadsheet = await sheets.spreadsheets.get({ spreadsheetId });
  const sheetName = spreadsheet.data.sheets?.[0]?.properties?.title ?? "Sheet1";
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${sheetName}!A:Z`
  });

  const rows = response.data.values ?? [];
  if (rows.length === 0) return [];

  const headers = rows[0].map((header) => normalizeHeader(header));

  return rows
    .slice(1)
    .map((row, index) => rowToTheme(row, headers, index))
    .filter((theme) => theme.roomName)
    .sort((a, b) => [a.area, a.brand, a.branch, a.roomName].join(" ").localeCompare([b.area, b.brand, b.branch, b.roomName].join(" "), "ko"));
}

function rowToTheme(row: string[], headers: string[], index: number): ThemeOption {
  const pick = (field: keyof Omit<ThemeOption, "id">, fallbackIndex?: number) => {
    const aliases = HEADER_ALIASES[field].map(normalizeHeader);
    const headerIndex = headers.findIndex((header) => aliases.includes(header));
    const valueIndex = headerIndex === -1 ? fallbackIndex : headerIndex;
    return valueIndex === undefined ? "" : String(row[valueIndex] ?? "").trim();
  };

  const theme: ThemeOption = {
    id: pick("themeUrl") || `${pick("brand", 1)}-${pick("branch", 2)}-${pick("roomName", 0)}-${index}`,
    roomName: pick("roomName", 0),
    brand: pick("brand", 1),
    branch: pick("branch", 2),
    area: pick("area", 3),
    themeUrl: pick("themeUrl", 4),
    genre: pick("genre", 5),
    tags: normalizeTags(pick("tags", 6))
  };

  return theme;
}

function normalizeHeader(value: unknown) {
  return String(value ?? "")
    .trim()
    .replace(/\s+/g, "")
    .toLowerCase();
}
