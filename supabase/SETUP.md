# ============================================================================
# FacilServ — COLE ISSO NO SQL EDITOR DO SUPABASE (uma vez só)
# URL: https://supabase.com/dashboard/project/zasqvbfvrkdkzhtcfwcv/sql
# ============================================================================
# 1. Abra a URL acima
# 2. Clique em "New query"
# 3. Cole TODO o conteúdo deste arquivo
# 4. Clique em "Run" (ou Ctrl+Enter)
# 5. Volte ao app — o indicador vai mudar para "Sincronizado"
# ============================================================================

create table if not exists public.fs_state (
  key text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.fs_state enable row level security;

drop policy if exists "fs_state_select" on public.fs_state;
create policy "fs_state_select" on public.fs_state for select to anon using (true);

drop policy if exists "fs_state_insert" on public.fs_state;
create policy "fs_state_insert" on public.fs_state for insert to anon with check (true);

drop policy if exists "fs_state_update" on public.fs_state;
create policy "fs_state_update" on public.fs_state for update to anon using (true) with check (true);

-- Verificação: deve retornar 1 linha com "ok"
select 'ok' as status from public.fs_state limit 1;
