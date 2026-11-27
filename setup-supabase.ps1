/**
 * setup-supabase.ps1
 * Cria a tabela fs_state no Supabase usando a REST API (PostgREST) + RPC.
 *
 * A PUBLISHABLE KEY não permite DDL direto.Este script tenta via RPC
 * `create_fs_state_table` (se você já tiver criado essa função) e, se não,
 * instrui a executar o schema.sql no SQL Editor (2 minutos).
 *
 * Uso:
 *   powershell -ExecutionPolicy Bypass -File setup-supabase.ps1
 */
$ErrorActionPreference = "Stop"

$SUPABASE_URL = "https://zasqvbfvrkdkzhtcfwcv.supabase.co"
$PUBLISHABLE = "sb_publishable_w7PaXbKCi_FYchM4AuDe4g_M27Qm0zP"
$headers = @{
  apikey = $PUBLISHABLE
  Authorization = "Bearer $PUBLISHABLE"
  "Content-Type" = "application/json"
}

Write-Host "=== FacilServ - setup Supabase ==="
Write-Host "URL: $SUPABASE_URL"

# 1) Testa se a tabela ja existe
try {
  $r = Invoke-RestMethod -Uri "$SUPABASE_URL/rest/v1/fs_state?select=key&limit=1" -Headers $headers -Method Get -TimeoutSec 20
  Write-Host "[OK] Tabela fs_state ja existe. Nada a fazer."
  exit 0
} catch {
  Write-Host "[INFO] Tabela fs_state ainda nao existe."
}

# 2) Tenta criar via RPC (funcao auxiliar precisa existir no banco)
try {
  $body = '{}'
  $r = Invoke-RestMethod -Uri "$SUPABASE_URL/rest/v1/rpc/create_fs_state_table" -Headers $headers -Method Post -Body $body -TimeoutSec 20
  Write-Host "[OK] Tabela criada via RPC."
} catch {
  Write-Host ""
  Write-Host "============================================================"
  Write-Host "ACAO NECESSARIA (30 segundos):"
  Write-Host "1. Abra: https://supabase.com/dashboard/project/zasqvbfvrkdkzhtcfwcv/sql"
  Write-Host "2. Cole o conteudo de: supabase/schema.sql"
  Write-Host "3. Clique em RUN"
  Write-Host "4. Rode este script novamente para confirmar"
  Write-Host "============================================================"
  Write-Host ""
  exit 1
}

# 3) Verificacao final
try {
  Invoke-RestMethod -Uri "$SUPABASE_URL/rest/v1/fs_state?select=key&limit=1" -Headers $headers -Method Get -TimeoutSec 20 | Out-Null
  Write-Host "[OK] Verificado: fs_state existe e esta acessivel."
} catch {
  Write-Host "[ERRO] Tabela ainda inacessivel. Verifique as policies RLS."
  exit 1
}
