import { dataStage, requireDeskViewer } from "../../../../lib/auth";
import { deleteItem, updateItem, type DeskStatus } from "../../../../lib/items";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const viewer = await requireDeskViewer(request);
  if (viewer instanceof Response) return viewer;

  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1) {
    return Response.json({ error: "invalid_id" }, { status: 400 });
  }

  let body: { status?: string; title?: string; body?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const patch: { status?: DeskStatus; title?: string; body?: string } = {};
  if (body.status === "open" || body.status === "done") patch.status = body.status;
  if (typeof body.title === "string") {
    const title = body.title.trim();
    if (!title || title.length > 200) {
      return Response.json({ error: "invalid_title" }, { status: 400 });
    }
    patch.title = title;
  }
  if (typeof body.body === "string") {
    patch.body = body.body.trim().slice(0, 4000);
  }
  if (!patch.status && !patch.title && patch.body === undefined) {
    return Response.json({ error: "empty_patch" }, { status: 400 });
  }

  const item = await updateItem(id, dataStage(viewer), patch);
  if (!item) return Response.json({ error: "not_found" }, { status: 404 });
  return Response.json(
    { item },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function DELETE(request: Request, { params }: Params) {
  const viewer = await requireDeskViewer(request);
  if (viewer instanceof Response) return viewer;

  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1) {
    return Response.json({ error: "invalid_id" }, { status: 400 });
  }

  const deleted = await deleteItem(id, dataStage(viewer));
  if (!deleted) return Response.json({ error: "not_found" }, { status: 404 });
  return new Response(null, { status: 204 });
}
