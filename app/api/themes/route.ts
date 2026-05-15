import { getThemes } from "@/lib/themes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const themes = await getThemes();
  return Response.json({ themes }, { headers: { "Cache-Control": "no-store" } });
}
