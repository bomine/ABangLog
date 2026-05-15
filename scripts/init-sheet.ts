import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { google } from "googleapis";
import { RECORD_HEADERS } from "../lib/records";

const SHEET_NAME = "Records";

function loadDotEnvLocal() {
  const file = resolve(process.cwd(), ".env.local");
  if (!existsSync(file)) return;

  const text = readFileSync(file, "utf8");
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const index = trimmed.indexOf("=");
    const key = trimmed.slice(0, index).trim();
    const raw = trimmed.slice(index + 1).trim();
    const value = raw.replace(/^['"]|['"]$/g, "");
    process.env[key] ??= value;
  }
}

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} 환경변수가 필요합니다.`);
  return value;
}

async function ensureRecordsSheet() {
  loadDotEnvLocal();

  const spreadsheetId = required("GOOGLE_SHEETS_SPREADSHEET_ID");
  const auth = new google.auth.JWT({
    email: required("GOOGLE_SERVICE_ACCOUNT_EMAIL"),
    key: required("GOOGLE_PRIVATE_KEY").replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"]
  });
  const sheets = google.sheets({ version: "v4", auth });

  const spreadsheet = await sheets.spreadsheets.get({ spreadsheetId });
  const hasRecords = spreadsheet.data.sheets?.some((sheet) => sheet.properties?.title === SHEET_NAME);

  if (!hasRecords) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [{ addSheet: { properties: { title: SHEET_NAME } } }]
      }
    });
  }

  const headerResponse = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${SHEET_NAME}!1:1`
  });
  const headers = headerResponse.data.values?.[0] ?? [];

  if (RECORD_HEADERS.some((header, index) => headers[index] !== header)) {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `${SHEET_NAME}!A1:${columnName(RECORD_HEADERS.length)}1`,
      valueInputOption: "RAW",
      requestBody: { values: [[...RECORD_HEADERS]] }
    });
  }
}

function columnName(index: number) {
  let name = "";
  let n = index;
  while (n > 0) {
    const remainder = (n - 1) % 26;
    name = String.fromCharCode(65 + remainder) + name;
    n = Math.floor((n - 1) / 26);
  }
  return name;
}

async function main() {
  await ensureRecordsSheet();
  console.log("Records 시트와 헤더가 준비되었습니다.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
