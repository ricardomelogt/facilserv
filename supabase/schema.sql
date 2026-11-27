-- ==========================================================================
-- FacilServ — schema mínimo para o protótipo (Supabase Postgres)
-- Execute no SQL Editor do Supabase: https://supabase.com/dashboard
-- ==========================================================================

create table if not exists public.fs_state (
  key text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.fs_state enable row level security;

-- Protótipo: acesso anônimo para permitir abrir a aplicação sem login.
-- IMPORTANTE: em produção, substituir por policies baseadas em auth.uid().
drop policy if exists "fs_state select anon" on public.fs_state;
create policy "fs_state select anon"
  on public.fs_state for select
  to anon
  using (true);

drop policy if exists "fs_state insert anon" on public.fs_state;
create policy "fs_state insert anon"
  on public.fs_state for insert
  to anon
  with check (true);

drop policy if exists "fs_state update anon" on public.fs_state;
create policy "fs_state update anon"
  on public.fs_state for update
  to anon
  using (true)
  with check (true);

-- Habilita o Realtime (opcional: sincronização entre abas)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'fs_state'
  ) then
    alter publication supabase_realtime add table public.fs_state;
  end if;
end $$;

-- Comentário de segurança
comment on table public.fs_state is
  'Estado do protótipo FacilServ. Em produção, usar RLS por usuário e tabelas por domínio.';
