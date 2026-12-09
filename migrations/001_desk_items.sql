create table if not exists desk_items (
  id bigserial primary key,
  kind text not null check (kind in ('work', 'study', 'note')),
  title text not null,
  body text not null default '',
  status text not null default 'open' check (status in ('open', 'done')),
  author_sub text not null,
  author_name text not null default '',
  stage text not null default 'production',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists desk_items_kind_stage_idx on desk_items (kind, stage, created_at desc);
create index if not exists desk_items_status_stage_idx on desk_items (status, stage);
