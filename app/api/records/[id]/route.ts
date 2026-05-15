import { isAdminRequest, requireAdmin } from "@/lib/auth";
import { mergeRecord, publicRecord, isDeleted } from "@/lib/records";
import { updateRecordSchema } from "@/lib/schema";
import { findRecordById, softDeleteRecordById, updateRecordById } from "@/lib/sheets";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  const record = await findRecordById(id);

  if (!record || isDeleted(record)) {
    return Response.json({ error: "기록을 찾을 수 없습니다." }, { status: 404 });
  }

  return Response.json({ record: publicRecord(record, await isAdminRequest()) });
}

export async function PATCH(request: Request, { params }: Params) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const current = await findRecordById(id);
  if (!current || isDeleted(current)) {
    return Response.json({ error: "기록을 찾을 수 없습니다." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = updateRecordSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "입력값을 확인하세요.", issues: parsed.error.flatten() }, { status: 400 });
  }

  const updated = await updateRecordById(id, mergeRecord(current, parsed.data));
  return Response.json({ record: updated });
}

export async function DELETE(_request: Request, { params }: Params) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const deleted = await softDeleteRecordById(id);
  if (!deleted) {
    return Response.json({ error: "기록을 찾을 수 없습니다." }, { status: 404 });
  }

  return Response.json({ ok: true });
}
