import { isAdminRequest } from "@/lib/auth";
import { getRecords } from "@/lib/sheets";
import { buildStats } from "@/lib/stats";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const records = await getRecords();
  const stats = buildStats(records);

  if (!(await isAdminRequest())) {
    const { averageDifficulty: _averageDifficulty, ...publicStats } = stats;
    return Response.json({ stats: publicStats }, { headers: { "Cache-Control": "no-store" } });
  }

  return Response.json({ stats }, { headers: { "Cache-Control": "no-store" } });
}
