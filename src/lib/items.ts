import { sql } from "./db";

export type DeskKind = "work" | "study" | "note";
export type DeskStatus = "open" | "done";

export type DeskItem = {
  id: number;
  kind: DeskKind;
  title: string;
  body: string;
  status: DeskStatus;
  author_sub: string;
  author_name: string;
  stage: string;
  created_at: string;
  updated_at: string;
};

export async function listItems(stage: string, kind?: DeskKind) {
  if (kind) {
    return sql<DeskItem>(
      `select id, kind, title, body, status, author_sub, author_name, stage,
              created_at::text, updated_at::text
       from desk_items
       where stage = $1 and kind = $2
       order by status asc, created_at desc`,
      [stage, kind],
    );
  }
  return sql<DeskItem>(
    `select id, kind, title, body, status, author_sub, author_name, stage,
            created_at::text, updated_at::text
     from desk_items
     where stage = $1
     order by kind asc, status asc, created_at desc`,
    [stage],
  );
}

export async function createItem(input: {
  kind: DeskKind;
  title: string;
  body: string;
  authorSub: string;
  authorName: string;
  stage: string;
}) {
  const rows = await sql<DeskItem>(
    `insert into desk_items (kind, title, body, author_sub, author_name, stage)
     values ($1, $2, $3, $4, $5, $6)
     returning id, kind, title, body, status, author_sub, author_name, stage,
               created_at::text, updated_at::text`,
    [
      input.kind,
      input.title,
      input.body,
      input.authorSub,
      input.authorName,
      input.stage,
    ],
  );
  return rows[0];
}

export async function updateItem(
  id: number,
  stage: string,
  patch: { status?: DeskStatus; title?: string; body?: string },
) {
  const rows = await sql<DeskItem>(
    `update desk_items
     set status = coalesce($3, status),
         title = coalesce($4, title),
         body = coalesce($5, body),
         updated_at = now()
     where id = $1 and stage = $2
     returning id, kind, title, body, status, author_sub, author_name, stage,
               created_at::text, updated_at::text`,
    [id, stage, patch.status ?? null, patch.title ?? null, patch.body ?? null],
  );
  return rows[0] ?? null;
}

export async function deleteItem(id: number, stage: string) {
  const rows = await sql<{ id: number }>(
    `delete from desk_items where id = $1 and stage = $2 returning id`,
    [id, stage],
  );
  return rows[0] ?? null;
}
