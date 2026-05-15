import { isAdminRequest, requireAdmin } from "@/lib/auth";
import { appendRecord, getRecords } from "@/lib/sheets";
import { createRecord, publicRecord } from "@/lib/records";
import { createRecordSchema, listQuerySchema } from "@/lib/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsedQuery = listQuerySchema.safeParse(Object.fromEntries(searchParams));
  if (!parsedQuery.success) {
    return Response.json({ error: "검색 조건을 확인하세요.", issues: parsedQuery.error.flatten() }, { status: 400 });
  }
  const query = parsedQuery.data;
  const isAdmin = await isAdminRequest();
  const sort = !isAdmin && query.sort === "difficulty" ? "playedAt" : query.sort;
  const records = await getRecords();

  const filtered = records
    .filter((record) => {
      const keyword = query.q.toLowerCase();
      const target = [record.roomName, record.brand, record.branch, record.area, record.genre, record.tags]
        .join(" ")
        .toLowerCase();

      return (
        (!keyword || target.includes(keyword)) &&
        (query.area === "ALL" || record.area === query.area) &&
        (query.genre === "ALL" || record.genre === query.genre)
      );
    })
    .sort((a, b) => {
      if (sort === "playedAt") return String(b.playedAt).localeCompare(String(a.playedAt));
      return Number(b[sort]) - Number(a[sort]);
    });

  return Response.json(
    {
      records: filtered.map((record) => publicRecord(record, isAdmin)),
      filters: {
        areas: unique(records.map((record) => String(record.area)).filter(Boolean)),
        genres: unique(records.map((record) => String(record.genre)).filter(Boolean))
      }
    },
    {
      headers: { "Cache-Control": "no-store" }
    }
  );
}

export async function POST(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const body = await request.json().catch(() => null);
  const parsed = createRecordSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "입력값을 확인하세요.", issues: parsed.error.flatten() }, { status: 400 });
  }

  const record = await appendRecord(createRecord(parsed.data));
  return Response.json({ record }, { status: 201 });
}

function unique(values: string[]) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b, "ko"));
}
