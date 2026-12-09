import { dataStage, requireDeskViewer, viewerLabel } from "../../../lib/auth";
import { createItem, listItems, type DeskKind } from "../../../lib/items";

export async function GET(request: Request) {
  const viewer = await requireDeskViewer(request);
  if (viewer instanceof Response) return viewer;

  const url = new URL(request.url);
  const kind = url.searchParams.get("kind");
  const allowed: DeskKind[] = ["work", "study", "note"];
  const filter =
    kind && allowed.includes(kind as DeskKind) ? (kind as DeskKind) : undefined;
  const items = await listItems(dataStage(viewer), filter);
  return Response.json(
    { items, viewer: { name: viewerLabel(viewer), stage: dataStage(viewer) } },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function POST(request: Request) {
  const viewer = await requireDeskViewer(request);
  if (viewer instanceof Response) return viewer;

  let body: { kind?: string; title?: string; body?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const kind = body.kind;
  if (kind !== "work" && kind !== "study" && kind !== "note") {
    return Response.json({ error: "invalid_kind" }, { status: 400 });
  }
  const title = (body.title ?? "").trim();
  if (!title || title.length > 200) {
    return Response.json({ error: "invalid_title" }, { status: 400 });
  }
  const text = (body.body ?? "").trim().slice(0, 4000);

  const item = await createItem({
    kind,
    title,
    body: text,
    authorSub: viewer.sub,
    authorName: viewerLabel(viewer),
    stage: dataStage(viewer),
  });

  return Response.json(
    { item },
    { status: 201, headers: { "cache-control": "private, no-store" } },
  );
}
