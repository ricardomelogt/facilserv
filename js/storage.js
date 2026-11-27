/**
 * storage.js
 * Camada de persistência sobre localStorage.
 * Mantém o protótipo sem backend, seguindo o briefing.
 */
import { buildAllSeed } from "./mock-data.js";

const SEED_VERSION = 3;

const STORAGE_KEYS = {
  version: "fs_seed_version",
  users: "fs_users",
  currentUser: "fs_current_user",
  orders: "fs_orders",
  providers: "fs_providers",
  milestones: "fs_milestones",
  payments: "fs_payments",
  fiscalNotes: "fs_fiscal_notes",
  proposals: "fs_proposals",
  costCenters: "fs_cost_centers",
  catalog: "fs_catalog",
  reviews: "fs_reviews",
  auditTrail: "fs_audit_trail",
  notifications: "fs_notifications",
};

class Storage {
  constructor() {
    this._onChange = null;
    this._suppressSync = false;
    this._seed();
    this._initRemote();
  }

  /** Liga a sincronização remota apenas no navegador (Node/QA permanece offline). */
  async _initRemote() {
    if (typeof window === "undefined") return;
    try {
      const mod = await import("./supabase.js");
      if (!mod.isSupabaseConfigured) return;
      mod.attach(this);
      await mod.start();
    } catch (e) {
      console.warn("[FacilServ] Supabase indisponível; usando localStorage.", e);
    }
  }

  setSyncHandler(fn) { this._onChange = fn; }
  readRaw(key) { return this._get(key, null); }

  getSyncableKeys() {
    return Object.values(STORAGE_KEYS).filter((k) => k !== STORAGE_KEYS.currentUser && k !== STORAGE_KEYS.version);
  }

  applyRemote(values) {
    this._suppressSync = true;
    try {
      Object.entries(values).forEach(([key, value]) => {
        if (this.getSyncableKeys().includes(key)) {
          localStorage.setItem(key, JSON.stringify(value));
        }
      });
    } finally {
      this._suppressSync = false;
    }
  }

  _get(key, def) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? def : JSON.parse(raw);
    } catch (e) {
      return def;
    }
  }

  _set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      if (!this._suppressSync && this._onChange) this._onChange(key, value);
    } catch (e) {
      console.warn("Storage write failed", key, e);
    }
  }

  _seed() {
    // Migração: dados de versões antigas (ex.: 3 prestadores sem campos novos)
    // quebravam o render. Se a versão mudou, descarta o mock antigo e reseed.
    if (this._get(STORAGE_KEYS.version, 0) !== SEED_VERSION) {
      Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
      this._set(STORAGE_KEYS.version, SEED_VERSION);
    }

    // Dataset único e determinístico (js/mock-data.js). Novos objetos a cada seed.
    const seed = buildAllSeed();
    const initial = {
      [STORAGE_KEYS.users]: seed.users,
      [STORAGE_KEYS.providers]: seed.providers,
      [STORAGE_KEYS.orders]: seed.orders,
      [STORAGE_KEYS.proposals]: seed.proposals,
      [STORAGE_KEYS.payments]: seed.payments,
      [STORAGE_KEYS.fiscalNotes]: seed.fiscalNotes,
      [STORAGE_KEYS.costCenters]: seed.costCenters,
      [STORAGE_KEYS.catalog]: seed.catalog,
      [STORAGE_KEYS.reviews]: seed.reviews,
      [STORAGE_KEYS.auditTrail]: seed.auditTrail,
      [STORAGE_KEYS.notifications]: seed.notifications,
      [STORAGE_KEYS.milestones]: {},
    };
    for (const [key, value] of Object.entries(initial)) {
      if (this._get(key, null) === null) this._set(key, value);
    }
  }

  /* ---------- Users ---------- */
  getUsers() { return this._get(STORAGE_KEYS.users, []); }
  getCurrentUser() { return this._get(STORAGE_KEYS.currentUser, null); }
  setCurrentUser(user) { this._set(STORAGE_KEYS.currentUser, user); }
  clearCurrentUser() { this._set(STORAGE_KEYS.currentUser, null); }

  /* ---------- Orders ---------- */
  getOrders() { return this._get(STORAGE_KEYS.orders, []); }
  setOrders(orders) { this._set(STORAGE_KEYS.orders, orders); }
  addOrder(order) {
    const orders = this.getOrders();
    orders.push(order);
    this.setOrders(orders);
    return order;
  }
  updateOrder(id, patch) {
    const orders = this.getOrders().map((o) => (o.id === id ? { ...o, ...patch } : o));
    this.setOrders(orders);
    return orders.find((o) => o.id === id);
  }
  getOrder(id) { return this.getOrders().find((o) => o.id === id); }

  /* ---------- Providers ---------- */
  getProviders() { return this._get(STORAGE_KEYS.providers, []); }

  /* ---------- Milestones ---------- */
  getMilestones(orderId) {
    const all = this._get(STORAGE_KEYS.milestones, {});
    return all[orderId] || [];
  }
  setMilestones(orderId, list) {
    const all = this._get(STORAGE_KEYS.milestones, {});
    all[orderId] = list;
    this._set(STORAGE_KEYS.milestones, all);
  }

  /* ---------- Payments ---------- */
  getPayments() { return this._get(STORAGE_KEYS.payments, []); }
  addPayment(payment) {
    const list = this.getPayments();
    list.push(payment);
    this._set(STORAGE_KEYS.payments, list);
    return payment;
  }

  /* ---------- Fiscal notes ---------- */
  getFiscalNotes() { return this._get(STORAGE_KEYS.fiscalNotes, []); }
  addFiscalNote(note) {
    const list = this.getFiscalNotes();
    list.push(note);
    this._set(STORAGE_KEYS.fiscalNotes, list);
    return note;
  }

  /* ---------- Proposals (propostas do prestador) ---------- */
  getProposals() { return this._get(STORAGE_KEYS.proposals, []); }
  setProposals(list) { this._set(STORAGE_KEYS.proposals, list); }
  addProposal(proposal) {
    const list = this.getProposals();
    list.push(proposal);
    this.setProposals(list);
    return proposal;
  }
  updateProposal(id, patch) {
    const list = this.getProposals().map((p) => (p.id === id ? { ...p, ...patch } : p));
    this.setProposals(list);
    return list.find((p) => p.id === id);
  }
  getProposalsByProvider(providerId) {
    return this.getProposals().filter((p) => p.providerId === providerId);
  }
  getProposalByOrder(orderId, providerId) {
    return this.getProposals().find((p) => p.orderId === orderId && p.providerId === providerId);
  }

  /* ---------- Novos domínios do dataset ampliado ---------- */
  getCostCenters() { return this._get(STORAGE_KEYS.costCenters, []); }

  /* Integridade referencial: nenhum serviço é oferecido sem prestador vinculado */
  getCatalog() {
    const items = this._get(STORAGE_KEYS.catalog, []);
    const providerIds = new Set(this.getProviders().map((p) => p.id));
    return items.filter((item) => providerIds.has(item.providerId));
  }

  addCatalogItem(item) {
    const providerExists = this.getProviders().some((p) => p.id === item.providerId);
    if (!providerExists) {
      throw new Error(`Serviço "${item.title}" não pode ser oferecido sem um prestador vinculado.`);
    }
    const items = this._get(STORAGE_KEYS.catalog, []);
    items.push(item);
    this._set(STORAGE_KEYS.catalog, items);
    return item;
  }

  catalogIntegrity() {
    const providerIds = new Set(this.getProviders().map((p) => p.id));
    const items = this._get(STORAGE_KEYS.catalog, []);
    return {
      total: items.length,
      valid: items.filter((i) => providerIds.has(i.providerId)).length,
      orphans: items.filter((i) => !providerIds.has(i.providerId)).map((i) => i.id),
    };
  }
  getReviews() { return this._get(STORAGE_KEYS.reviews, []); }
  getAuditTrail() { return this._get(STORAGE_KEYS.auditTrail, []); }
  getNotifications() { return this._get(STORAGE_KEYS.notifications, []); }
  getReviewsByProvider(providerId) { return this.getReviews().filter((r) => r.providerId === providerId); }
  getAuditByOrder(orderId) { return this.getAuditTrail().filter((e) => e.orderId === orderId); }
  getNotificationsFor(userId) { return this.getNotifications().filter((n) => n.userId === userId); }
}

export const storage = new Storage();
