/**
 * supabase.js
 * Integração com Supabase para o protótipo FacilServ.
 *
 * Estratégia:
 *  - `localStorage` continua sendo o cache síncrono (toda a app é síncrona).
 *  - Esta camada faz pull (remoto -> local) no boot e push (local -> remoto)
 *    debounced a cada mudança, usando a tabela `fs_state` (key/data).
 *  - Se o Supabase estiver indisponível ou o schema não existir, a app segue
 *    funcionando 100% offline.
 *
 * A PUBLISHABLE KEY é pública por design; a segurança real deve vir do RLS.
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const SUPABASE_URL = "https://zasqvbfvrkdkzhtcfwcv.supabase.co";
const SUPABASE_KEY = "sb_publishable_w7PaXbKCi_FYchM4AuDe4g_M27Qm0zP";
const TABLE = "fs_state";
const PUSH_DELAY = 400;

const client = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const state = {
  storage: null,
  status: "idle",
  lastSync: null,
  error: null,
  timer: null,
  listeners: new Set(),
};

function setStatus(status, error = null) {
  state.status = status;
  state.error = error ? String(error.message || error) : null;
  state.listeners.forEach((fn) => fn(getStatus()));
  window.dispatchEvent(new CustomEvent("fs:sync-status", { detail: getStatus() }));
}

export function getStatus() {
  return { ...state };
}

export function onStatusChange(fn) {
  state.listeners.add(fn);
  return () => state.listeners.delete(fn);
}

/** Filtra as chaves que devem ser sincronizadas (tudo menos sessão local/versão). */
function syncableKeys(storage) {
  return storage.getSyncableKeys();
}

export function attach(storage) {
  state.storage = storage;
  storage.setSyncHandler(() => schedulePush());
}

function schedulePush() {
  if (!state.storage) return;
  clearTimeout(state.timer);
  setStatus("pending");
  state.timer = setTimeout(() => push(), PUSH_DELAY);
}

export async function push() {
  if (!state.storage) return;
  const rows = syncableKeys(state.storage).map((key) => ({
    key,
    data: state.storage.readRaw(key),
    updated_at: new Date().toISOString(),
  }));
  const { error } = await client.from(TABLE).upsert(rows, { onConflict: "key" });
  if (error) {
    setStatus("error", error);
    return false;
  }
  state.lastSync = new Date().toISOString();
  setStatus("online");
  return true;
}

export async function pull() {
  if (!state.storage) return false;
  const { data, error } = await client.from(TABLE).select("key,data,updated_at");
  if (error) {
    setStatus("error", error);
    return false;
  }
  if (!data || data.length === 0) {
    // Banco vazio: sobe o estado local como seed remoto
    return await push();
  }
  const values = {};
  data.forEach((row) => { values[row.key] = row.data; });
  state.storage.applyRemote(values);
  state.lastSync = new Date().toISOString();
  setStatus("online");
  return true;
}

export async function start() {
  setStatus("connecting");
  const ok = await pull();
  if (!ok) {
    const hint = state.error && /404|not found/i.test(state.error)
      ? "Tabela fs_state não existe. Execute supabase/schema.sql no SQL Editor."
      : state.error;
    setStatus("offline", hint);
  }
  return ok;
}

export async function forceSync() {
  return await push();
}

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);
