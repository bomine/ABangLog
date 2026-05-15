import "server-only";
import { google } from "googleapis";
import { getEnv } from "./env";
import { EscapeRecord, RECORD_HEADERS, isDeleted, recordToRow, rowToRecord } from "./records";

const SHEET_NAME = "Records";

export async function getSheetsClient(spreadsheetIdOverride?: string) {
  const env = getEnv();
  const auth = new google.auth.JWT({
    email: env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: env.GOOGLE_PRIVATE_KEY,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"]
  });

  return {
    spreadsheetId: spreadsheetIdOverride ?? env.GOOGLE_SHEETS_SPREADSHEET_ID,
    sheets: google.sheets({ version: "v4", auth })
  };
}

export async function ensureRecordsSheet() {
  const { sheets, spreadsheetId } = await getSheetsClient();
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

export async function getRecords(options: { includeDeleted?: boolean } = {}) {
  const { sheets, spreadsheetId } = await getSheetsClient();
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${SHEET_NAME}!A2:${columnName(RECORD_HEADERS.length)}`
  });

  const rows = response.data.values ?? [];
  const records = rows.map(rowToRecord).filter((record) => options.includeDeleted || !isDeleted(record));

  return records;
}

export async function appendRecord(record: EscapeRecord) {
  const { sheets, spreadsheetId } = await getSheetsClient();

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${SHEET_NAME}!A:${columnName(RECORD_HEADERS.length)}`,
    valueInputOption: "RAW",
    insertDataOption: "INSERT_ROWS",
    requestBody: { values: [recordToRow(record)] }
  });

  return record;
}

export async function updateRecordById(id: string, nextRecord: EscapeRecord) {
  const target = await findRowById(id);
  if (!target) return null;

  const { sheets, spreadsheetId } = await getSheetsClient();
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${SHEET_NAME}!A${target.rowNumber}:${columnName(RECORD_HEADERS.length)}${target.rowNumber}`,
    valueInputOption: "RAW",
    requestBody: { values: [recordToRow(nextRecord)] }
  });

  return nextRecord;
}

export async function softDeleteRecordById(id: string) {
  const target = await findRowById(id);
  if (!target) return null;

  const deleted: EscapeRecord = {
    ...target.record,
    updatedAt: new Date().toISOString(),
    isDeleted: "TRUE"
  };

  return updateRecordById(id, deleted);
}

export async function findRecordById(id: string) {
  const target = await findRowById(id);
  return target?.record ?? null;
}

async function findRowById(id: string) {
  const { sheets, spreadsheetId } = await getSheetsClient();
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${SHEET_NAME}!A2:${columnName(RECORD_HEADERS.length)}`
  });

  const rows = response.data.values ?? [];
  const index = rows.findIndex((row) => row[0] === id);
  if (index === -1) return null;

  return {
    rowNumber: index + 2,
    record: rowToRecord(rows[index])
  };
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
