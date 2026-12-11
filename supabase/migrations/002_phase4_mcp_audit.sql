-- KurMovie Phase 4: MCP Audit Logging & Editorial Comment Replies

create table if not exists public.mcp_audit_logs (
  id bigserial primary key,
  tool_name text not null,
  client_label text not null,
  args_summary text not null default '{}',
  result_status text not null check (result_status in ('ok', 'blocked', 'error')),
  result_note text,
  created_at timestamptz not null default now()
);

alter table public.member_reviews
  add column if not exists admin_reply text,
  add column if not exists admin_reply_status text not null default 'draft'
    check (admin_reply_status in ('draft', 'published'));

alter table public.mcp_audit_logs enable row level security;

create policy "Admin read mcp audit logs" on public.mcp_audit_logs
  for select using (public.is_admin());

create policy "Admin insert mcp audit logs" on public.mcp_audit_logs
  for insert with check (public.is_admin());
