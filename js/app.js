/**
 * app.js
 * FacilServ — Single Page Application (prototipo MVP)
 * HTML + CSS + JS moderno, dados em localStorage, comportamento guiado por BDD.
 */
import { bdd } from "./bdd.js";
import { storage } from "./storage.js";
import { userAuthFeature } from "./features/user-auth.feature.js";
import { orderCreateFeature } from "./features/order-create.feature.js";
import { orderExecutionFeature } from "./features/order-execution.feature.js";
import { paymentFiscalFeature } from "./features/payment-fiscal.feature.js";
import { providerOnboardingFeature } from "./features/provider-onboarding.feature.js";
import { providerProposalFeature } from "./features/provider-proposal.feature.js";
import { providerExecutionFeature } from "./features/provider-execution.feature.js";
import { catalogIntegrityFeature } from "./features/catalog-integrity.feature.js";
import { registerSteps } from "./bdd-steps.js";
import { ROUTES, getRole, buildMenu, getPrimaryAction, destinationForRole } from "./nav.js";

/* ==========================================================================
   Estado da aplicação
   ========================================================================== */
const state = {
  route: "home",
  user: null,
  commissionRate: 0.1, // 10% — exibido com transparência (D3)
};

/* ==========================================================================
   Utilitários de DOM
   ========================================================================== */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function formatMoney(v) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v || 0);
}

function toast(message, kind = "success") {
  const el = $("#toast");
  el.textContent = message;
  el.className = `toast ${kind === "danger" ? "bg-danger" : ""} show`;
  el.style.background = kind === "danger" ? `rgb(var(--color-danger))` : `rgb(var(--color-text))`;
  setTimeout(() => el.classList.remove("show"), 3000);
}

function openModal(html) {
  $("#modal-body").innerHTML = html;
  $("#modal-backdrop").ariaHidden = "false";
  $("#modal").ariaHidden = "false";
  $("#modal").style.opacity = "1";
  $("#modal").style.pointerEvents = "auto";
  $("#modal-backdrop").style.opacity = "1";
  $("#modal-backdrop").style.pointerEvents = "auto";
}
function closeModal() {
  $("#modal").style.opacity = "0";
  $("#modal").style.pointerEvents = "none";
  $("#modal-backdrop").style.opacity = "0";
  $("#modal-backdrop").style.pointerEvents = "none";
}

function navigate(route) {
  state.route = route;
  const hash = "#" + route;
  if (window.location.hash !== hash) {
    window.history.pushState(null, "", hash);
  }
  render();
}

/* ==========================================================================
   Registro de passos BDD (Given/When/Then)
   ========================================================================== */
function registerBddSteps() {
  registerSteps(bdd, storage);
}

/* ==========================================================================
   Renderização de views
   ========================================================================== */
function render() {
  // esconde todas as views
  $$(".view").forEach((v) => (v.style.display = "none"));
  const active = $(`#view-${state.route}`);
  if (active) active.style.display = "block";

  state.user = storage.getCurrentUser();

  switch (state.route) {
    case "home": renderHome(); break;
    case "how": renderHow(); break;
    case "dashboard": renderDashboard(); break;
    case "orders": renderOrders(); break;
    case "new-order": renderNewOrder(); break;
    case "order-detail": renderOrderDetail(); break;
    case "providers": renderProviders(); break;
    case "catalog": renderCatalog(); break;
    case "profile": renderProfile(); break;
    case "login": renderLogin(); break;
    case "provider-dashboard": renderProviderDashboard(); break;
    case "opportunities": renderOpportunities(); break;
    case "my-jobs": renderMyJobs(); break;
    case "earnings": renderEarnings(); break;
    case "fiscal": renderFiscal(); break;
    case "provider-profile": renderProviderProfile(); break;
    case "bdd": renderBdd(); break;
    default: renderHome();
  }

  // header e menu são renderizados de uma única vez, a partir da config de rotas
  renderHeader();
}

/* ---------- Home (landing page de marketing) ---------- */
function renderHome() {
  // nada a injetar; a landing page é estática no HTML
}

/* ---------- Como funciona (detalhado) ---------- */
function renderHow() {
  // página estática no HTML
}

/* ---------- Header + menu (fonte única: nav.js) ---------- */
let closeDrawerRef = () => {};

function renderHeader() {
  const user = storage.getCurrentUser();
  const role = getRole(user);
  const isPublic = state.route === "home" || state.route === "how" || state.route === "login" || state.route === "bdd";

  // Menu: árvore de navegação (hubs + dropdowns de domínio)
  const nav = $("#main-nav");
  if (nav) {
    const tree = buildMenu(role, state.route);
    const chevron = `<svg class="chevron" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;

    nav.innerHTML = `
      <ul class="nav-root" role="menubar">
        ${tree.map((node) => {
          if (node.route) {
            return `<li class="nav-node">
              <a href="#${node.route}" class="nav-link ${node.current ? "active" : ""}"
                 data-route="${node.route}" role="menuitem" ${node.current ? 'aria-current="page"' : ""}>
                <span>${node.label}</span>
              </a>
            </li>`;
          }
          return `<li class="nav-node has-submenu ${node.current ? "branch-current" : ""}">
            <button class="nav-parent ${node.current ? "active" : ""}" type="button"
                    aria-expanded="false" aria-controls="submenu-${node.id}" aria-haspopup="true">
              <span>${node.label}</span>${chevron}
            </button>
            <ul class="nav-submenu" id="submenu-${node.id}" role="menu">
              ${node.children.map((child) => `
                <li>
                  <a href="#${child.route}" class="nav-sublink ${child.current ? "active" : ""}"
                     data-route="${child.route}" role="menuitem" ${child.current ? 'aria-current="page"' : ""}>
                    ${child.label}
                  </a>
                </li>`).join("")}
            </ul>
          </li>`;
        }).join("")}
        <li class="nav-node nav-logout">
          <button class="nav-link" id="menu-logout" role="menuitem"><span>Sair</span></button>
        </li>
      </ul>`;

    // links (diretos e filhos)
    $$(".nav-link[data-route], .nav-sublink[data-route]", nav).forEach((item) => {
      item.addEventListener("click", (e) => {
        e.preventDefault();
        navigate(item.dataset.route);
        closeDrawerRef();
      });
    });

    // dropdowns: accordion exclusivo (abre um, fecha os outros)
    $$(".nav-parent", nav).forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const node = btn.closest(".nav-node");
        const willOpen = !node.classList.contains("is-open");
        $$(".nav-node.is-open", nav).forEach((other) => {
          other.classList.remove("is-open");
          $(".nav-parent", other)?.setAttribute("aria-expanded", "false");
        });
        if (willOpen) {
          node.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });

    $("#menu-logout").addEventListener("click", () => {
      storage.clearCurrentUser();
      toast("Sessão encerrada.");
      navigate("home");
      closeDrawerRef();
    });
  }

  // Fecha dropdowns ao clicar fora
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#main-nav")) {
      $$(".nav-node.is-open").forEach((node) => {
        node.classList.remove("is-open");
        $(".nav-parent", node)?.setAttribute("aria-expanded", "false");
      });
    }
  });

  // Ações do header: no máximo 2 (papel + CTA contextual)
  const actions = $("#header-actions");
  if (actions) {
    const primary = getPrimaryAction(state.route);
    const showPrimary = !isPublic && !!primary;
    actions.innerHTML = `
      ${showPrimary ? `<button class="btn btn-outline btn-sm header-role" id="header-role-switch" title="Alternar entre empresa e prestador">
        <span id="role-switch-label">${role === "provider" ? "Prestador" : "Empresa"}</span>
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>
      </button>` : ""}
      <button class="btn btn-primary btn-sm" data-route="${primary ? primary.route : "new-order"}">
        ${isPublic ? "Começar grátis" : primary.label}
      </button>`;

    const roleBtn = $("#header-role-switch");
    if (roleBtn) roleBtn.addEventListener("click", appSwitchRole);
    $$(".btn[data-route]", actions).forEach((btn) => {
      btn.addEventListener("click", (e) => { e.preventDefault(); navigate(btn.dataset.route); });
    });
  }
}

window.appSwitchRole = () => {
  const u = storage.getCurrentUser() || {};
  u.role = getRole(u) === "provider" ? "company" : "provider";
  storage.setCurrentUser(u);
  toast(`Agora você está no modo ${u.role === "provider" ? "prestador" : "empresa"}.`);
  navigate(destinationForRole(u.role));
};

/* ---------- Dashboard ---------- */
function renderDashboard() {
  const orders = storage.getOrders();
  const total = orders.length;
  const concluidos = orders.filter((o) => o.status === "CONCLUIDO").length;
  const emExecucao = orders.filter((o) => o.status === "EM_EXECUCAO" || o.status === "EM_ACEITE").length;
  const valorTotal = orders.reduce((s, o) => s + (o.budget || 0), 0);

  $("#stats-grid").innerHTML = `
    <div class="stat-card"><div class="stat-value">${total}</div><div class="stat-label">Pedidos</div></div>
    <div class="stat-card"><div class="stat-value">${concluidos}</div><div class="stat-label">Concluídos</div></div>
    <div class="stat-card"><div class="stat-value">${emExecucao}</div><div class="stat-label">Em execução</div></div>
    <div class="stat-card"><div class="stat-value">${formatMoney(valorTotal)}</div><div class="stat-label">Valor total</div></div>
  `;

  const recent = orders.slice().sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 5);
  if (recent.length === 0) {
    $("#recent-orders").innerHTML = `<div class="empty-state"><div class="empty-icon">📋</div><div>Nenhum pedido ainda. Crie o seu primeiro pedido.</div></div>`;
    return;
  }
  $("#recent-orders").innerHTML = `
    <table>
      <thead><tr><th>Pedido</th><th>Categoria</th><th>Status</th><th>Valor</th></tr></thead>
      <tbody>
        ${recent.map((o) => `
          <tr>
            <td><strong>#${o.id.slice(-4)}</strong></td>
            <td>${o.category}</td>
            <td><span class="badge badge-${o.status === "CONCLUIDO" ? "success" : o.status === "APROVADO" ? "warning" : "draft"}">${o.status}</span></td>
            <td>${formatMoney(o.budget)}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

/* ---------- Orders list ---------- */
function renderOrders() {
  const orders = storage.getOrders();
  const list = $("#orders-list");
  if (orders.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="empty-icon">📭</div><div>Nenhum pedido encontrado.</div></div>`;
    return;
  }
  list.innerHTML = `
    ${orders.map((o) => `
      <div class="milestone-card" style="cursor:pointer;" onclick="appNavigate('order-detail', '${o.id}')">
        <div style="flex:1;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;">
            <div class="milestone-title">${o.title}</div>
            <span class="badge badge-${o.status === "CONCLUIDO" ? "success" : "draft"}">${o.status}</span>
          </div>
          <div class="milestone-desc">${o.scope || "Sem descrição"}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-weight:700;">${formatMoney(o.budget)}</div>
          <div style="font-size:var(--text-xs);color:var(--color-text-muted)">#${o.id.slice(-4)}</div>
        </div>
      </div>
    `).join("")}
  `;
}

/* ---------- New order ---------- */
function renderNewOrder() {
  const form = $("#new-order-form");
  const msList = $("#milestones-list");

  // adicionar marco
  $("#add-milestone").onclick = () => {
    const row = document.createElement("div");
    row.className = "milestone-row";
    row.innerHTML = `
      <input type="text" class="form-input" placeholder="Nome do marco" required />
      <textarea class="form-textarea" rows="2" placeholder="Critério de aceite" required></textarea>
      <button type="button" class="btn btn-ghost btn-sm rem-milestone" aria-label="Remover marco">×</button>
    `;
    row.querySelector(".rem-milestone").onclick = () => row.remove();
    msList.appendChild(row);
  };

  form.onsubmit = (e) => {
    e.preventDefault();
    const title = $("#order-title").value.trim();
    const scope = $("#order-scope").value.trim();
    const budget = parseFloat($("#order-budget").value) || 0;
    const deadline = parseInt($("#order-deadline").value, 10) || 0;
    const category = $("#order-category").value;

    let valid = true;
    [["order-category","err-category"],["order-title","err-title"],["order-scope","err-scope"],["order-budget","err-budget"],["order-deadline","err-deadline"]].forEach(([id, errId]) => {
      const el = $(`#${id}`);
      const err = $(`#${errId}`);
      if (!el.value.trim() && id !== "order-budget" && id !== "order-deadline") { el.classList.add("ring-danger"); err.classList.add("show"); valid = false; }
      else { el.classList.remove("ring-danger"); err.classList.remove("show"); }
    });
    if (!category) { $("#order-category").classList.add("ring-danger"); $("#err-category").classList.add("show"); valid = false; }

    const msInputs = $$("#milestones-list .milestone-row");
    msInputs.forEach((row, i) => {
      const name = row.querySelector("input").value.trim();
      const crit = row.querySelector("textarea").value.trim();
      if (!name || !crit) { row.querySelector("input,textarea").classList.add("ring-danger"); valid = false; }
    });

    if (!valid) { toast("Preencha todos os campos obrigatórios", "danger"); return; }

    const milestones = Array.from(msInputs).map((row) => ({
      name: row.querySelector("input").value.trim(),
      criteria: row.querySelector("textarea").value.trim(),
      status: "PENDENTE",
      evidence: null,
    }));

    const order = {
      id: "ord_" + Date.now(),
      companyId: (storage.getCurrentUser() || {}).id || "guest",
      category,
      title,
      scope,
      budget,
      deadline,
      status: "RASCUNHO",
      milestones,
      createdAt: new Date().toISOString(),
    };
    storage.addOrder(order);
    toast("Pedido criado com sucesso! Pagamento retido em escrow.");
    navigate("orders");
  };
}

/* ---------- Order detail ---------- */
let currentOrderId = null;
function renderOrderDetail() {
  const id = currentOrderId;
  const order = storage.getOrder(id);
  if (!order) { toast("Pedido não encontrado"); navigate("orders"); return; }

  $("#detail-title").textContent = order.title;
  $("#detail-status").textContent = order.status;
  $("#detail-status").className = `badge badge-${order.status === "CONCLUIDO" ? "success" : order.status === "APROVADO" ? "warning" : "draft"}`;
  $("#d-category").textContent = order.category;
  $("#d-budget").textContent = formatMoney(order.budget);
  $("#d-deadline").textContent = `${order.deadline} dias úteis`;
  $("#d-provider").textContent = order.providerId ? "Carlos Tech (dev)" : "Não definido";

  // fluxo
  const flow = ["RASCUNHO", "CONTRATADO", "PAGO_RETIDO", "EM_EXECUCAO", "EM_ACEITE", "APROVADO", "PAGO_LIQUIDADO", "CONCLUIDO"];
  const currentIdx = flow.indexOf(order.status);
  $("#flow-steps").innerHTML = flow.map((s, i) => `
    <li class="flow-step ${i <= currentIdx ? "done" : ""}">
      <div class="step-num">${i + 1}</div>
      <div>
        <div class="step-label">${s.replace(/_/g, " ")}</div>
        <div class="step-note">${i === currentIdx ? "Estado atual" : ""}</div>
      </div>
    </li>
  `).join("");

  // marcos
  const ms = storage.getMilestones(id) || order.milestones || [];
  $("#detail-milestones").innerHTML = `
    ${ms.map((m, i) => `
      <div class="milestone-card ${m.status === "APROVADO" ? "done" : ""}">
        <div class="step-num">${m.status === "APROVADO" ? "✓" : i + 1}</div>
        <div class="milestone-info">
          <span class="milestone-title">${m.name}</span>
          <span class="milestone-desc">${m.criteria}</span>
        </div>
        <span class="milestone-status">${m.status}</span>
      </div>
    `).join("")}
  `;

  // ações
  const btnGroup = $("#detail-btn-group");
  const totalClient = order.budget;
  const commission = totalClient * state.commissionRate;
  const net = totalClient - commission;

  let actionsHtml = `
    <button class="btn btn-outline btn-sm" onclick="appNavigate('orders')">Voltar</button>
    <div style="margin-top:var(--space-3); padding-top:var(--space-3); border-top:1px solid rgb(var(--color-border)); font-size:var(--text-xs); color:var(--color-text-muted);">
      Transparência: cliente paga <strong>${formatMoney(totalClient)}</strong> • prestador recebe <strong>${formatMoney(net)}</strong> • comissão <strong>${formatMoney(commission)}</strong>
    </div>
  `;

  if (order.status === "EM_ACEITE" || order.status === "APROVADO") {
    actionsHtml += `
      <button class="btn btn-primary" onclick="appAcceptOrder('${id}')">Aprovar e liberar pagamento</button>
    `;
  }
  btnGroup.innerHTML = actionsHtml;
}

/* ---------- Catálogo (dados ricos estilo marketplace) ---------- */
let catalogFilter = "todos";
let catalogQuery = "";
function renderCatalog() {
  const items = storage.getCatalog();
  const cats = [["todos", "Todos"], ["tecnologia", "Tecnologia"], ["design", "Design"], ["marketing", "Marketing"], ["reforma", "Reformas"], ["consultoria", "Consultoria"]];

  const summary = $("#catalog-summary");
  if (summary && summary.children.length === 0) {
    const totalProviders = storage.getProviders().length;
    const avgRating = items.length ? (items.reduce((s, x) => s + x.rating, 0) / items.length).toFixed(1) : "0";
    summary.innerHTML = `
      <div class="stat-card"><div class="stat-value">${items.length}</div><div class="stat-label">Serviços em catálogo</div></div>
      <div class="stat-card"><div class="stat-value">${totalProviders}</div><div class="stat-label">Prestadores verificados</div></div>
      <div class="stat-card"><div class="stat-value">${avgRating} ★</div><div class="stat-label">Nota média</div></div>
      <div class="stat-card"><div class="stat-value">${storage.getReviews().length}</div><div class="stat-label">Avaliações verificadas</div></div>
    `;
  }

  const filters = $("#catalog-filters");
  filters.innerHTML = cats.map(([val, label]) =>
    `<button class="filter-chip ${catalogFilter === val ? "active" : ""}" data-cat="${val}">${label}</button>`
  ).join("");
  $$("#catalog-filters .filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => { catalogFilter = chip.dataset.cat; renderCatalog(); });
  });

  // Busca textual + filtro de categoria
  const q = catalogQuery.trim().toLocaleLowerCase("pt-BR");
  const byCategory = catalogFilter === "todos" ? items : items.filter((x) => x.category === catalogFilter);
  const list = q
    ? byCategory.filter((x) => [x.title, x.description, x.providerName, x.category, x.location, ...x.highlights]
        .join(" ").toLocaleLowerCase("pt-BR").includes(q))
    : byCategory;

  const hint = $("#catalog-hint");
  if (hint) {
    hint.textContent = q || catalogFilter !== "todos"
      ? `${list.length} serviço${list.length === 1 ? "" : "s"} encontrado${list.length === 1 ? "" : "s"}${q ? ` para "${catalogQuery.trim()}"` : ""}`
      : "";
  }

  const clear = $("#catalog-search-clear");
  if (clear) clear.hidden = !catalogQuery;

  $("#catalog-grid").innerHTML = list.length === 0
    ? `<div class="empty-state" style="grid-column:1/-1;"><div class="empty-icon">🔍</div><div>Nenhum serviço encontrado. Tente outro termo ou categoria.</div></div>`
    : list.map((x) => `
    <article class="catalog-card">
      <div class="catalog-thumb tone-${x.tone}" aria-hidden="true">
        <span class="catalog-icon">${x.icon}</span>
        ${x.badge ? `<span class="catalog-badge">${x.badge}</span>` : ""}
      </div>
      <div class="catalog-body">
        <div class="catalog-category">${x.category}</div>
        <h3 class="catalog-title">${x.title}</h3>
        <div class="catalog-rating">
          <span class="stars">${"★".repeat(Math.round(x.rating))}</span>
          <span>${x.rating.toFixed(1)} (${x.reviews})</span>
          <span class="catalog-sold">${x.sold}</span>
        </div>
        <div class="catalog-seller">
          <span class="seller-avatar">${x.providerName.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>
          <span>${x.providerName} · ${x.location}</span>
        </div>
        <ul class="catalog-highlights">
          ${x.highlights.map((h) => `<li>✓ ${h}</li>`).join("")}
        </ul>
        <p class="catalog-desc">${x.description}</p>
        <div class="catalog-price">
          ${x.oldPrice ? `<span class="old-price">${formatMoney(x.oldPrice)}</span>` : ""}
          <div class="price">${formatMoney(x.price)}</div>
          <div class="installments">${x.installments}</div>
        </div>
        <div class="catalog-meta">
          <span>Entrega em ${x.deliveryDays} dias úteis</span>
          <span>Nota fiscal inclusa</span>
        </div>
        <button class="btn btn-primary btn-sm catalog-cta" data-catalog-id="${x.id}">Contratar serviço</button>
      </div>
    </article>
  `).join("");

  $$(".catalog-cta").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = items.find((x) => x.id === btn.dataset.catalogId);
      if (!item) return;
      toast(`Serviço "${item.title}" selecionado. Preencha os dados do pedido.`);
      navigate("new-order");
    });
  });

  // Busca com debounce (evita re-render a cada tecla)
  const search = $("#catalog-search");
  if (search) {
    search.value = catalogQuery;
    let timer;
    search.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => { catalogQuery = search.value; renderCatalog(); $("#catalog-search")?.focus(); }, 180);
    });
  }
  const clearBtn = $("#catalog-search-clear");
  if (clearBtn) clearBtn.addEventListener("click", () => {
    catalogQuery = "";
    const input = $("#catalog-search");
    if (input) input.value = "";
    renderCatalog();
    input?.focus();
  });
}

/* ---------- Providers (perfil rico) ---------- */
function renderProviders() {
  const providers = storage.getProviders();
  const catalog = storage.getCatalog();
  const list = $("#providers-list");
  const safe = (arr) => Array.isArray(arr) ? arr : [];

  list.innerHTML = providers.map((p) => {
    const services = catalog.filter((s) => s.providerId === p.id);
    return `
    <article class="provider-card">
      <div class="provider-avatar tone-${p.tone || 1}">${p.avatar || "P"}</div>
      <div class="provider-main">
        <div class="provider-heading">
          <h3>${p.name}</h3>
          ${p.verified ? `<span class="badge badge-success">Verificado</span>` : ""}
          ${safe(p.badges).map((b) => `<span class="badge badge-draft">${b}</span>`).join("")}
        </div>
        <p class="provider-subtitle">${p.subtitle || ""}</p>
        <div class="provider-stats">
          <span><strong>${p.rating || "—"}</strong> ★ (${p.reviewsCount || 0})</span>
          <span>${p.jobs || 0} entregas</span>
          <span>${p.city || "—"}${p.state ? "/" + p.state : ""}</span>
          <span>${services.length} serviço${services.length === 1 ? "" : "s"} no catálogo</span>
          <span>SLA ${p.sla || "—"}</span>
        </div>
        <div class="provider-skills">${safe(p.skills).map((s) => `<span class="skill-chip">${s}</span>`).join("")}</div>
      </div>
      <div class="provider-side">
        <div class="provider-price">${p.priceRange || ""}</div>
        <div class="provider-rate">A partir de ${formatMoney(p.startingPrice || 0)}</div>
        <div class="provider-rehire">${p.repeatHireRate || 0}% recontratam</div>
        <button class="btn btn-outline btn-sm" data-provider-id="${p.id}">Ver portfólio</button>
      </div>
    </article>`;
  }).join("");

  $$("[data-provider-id]", list).forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = providers.find((x) => x.id === btn.dataset.providerId);
      if (!p) return;
      const services = catalog.filter((s) => s.providerId === p.id);
      openModal(`
        <h2>${p.name}</h2>
        <p style="color:rgb(var(--color-text-muted));font-size:var(--text-sm);margin-bottom:var(--space-3);">${p.subtitle}</p>
        <div class="kv-list">
          <div class="kv"><span class="k">Avaliação</span><span class="v">${p.rating} ★ (${p.reviewsCount})</span></div>
          <div class="kv"><span class="k">Entregas</span><span class="v">${p.jobs}</span></div>
          <div class="kv"><span class="k">Regime</span><span class="v">${p.subcategories.join(", ")}</span></div>
          <div class="kv"><span class="k">Conclusão no prazo</span><span class="v">${p.completionRate}%</span></div>
          <div class="kv"><span class="k">Desde</span><span class="v">${p.since}</span></div>
        </div>
        <h3 style="margin:var(--space-4) 0 var(--space-2);font-size:var(--text-base);">Serviços oferecidos</h3>
        <div class="provider-services">
          ${services.length
            ? services.map((s) => `<div class="kv"><span class="k">${s.title}</span><span class="v">${formatMoney(s.price)}</span></div>`).join("")
            : `<div class="provider-empty">Nenhum serviço vinculado a este prestador.</div>`}
        </div>
        <h3 style="margin:var(--space-4) 0 var(--space-2);font-size:var(--text-base);">Portfólio</h3>
        <div class="portfolio-grid">${safe(p.portfolio).map((w) => `<div class="portfolio-item tone-${w.tone || 1}"><span>${w.title}</span><small>${w.tag}</small></div>`).join("")}</div>
      `);
    });
  });
}

/* ---------- Profile ---------- */
function renderProfile() {
  const user = storage.getCurrentUser() || {};
  $("#profile-name").textContent = user.name || "Convidado";
  $("#profile-role").textContent = user.role === "provider" ? "Prestador de serviço" : "Empresa contratante";
  $("#profile-avatar").textContent = (user.name || "U").split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
  $("#profile-name-input").value = user.name || "";
  $("#profile-email").value = user.email || "";
  $("#profile-doc").value = user.doc || "";

  const btn = $("#btn-switch-role");
  btn.textContent = user.role === "provider" ? "Alternar para empresa" : "Alternar para prestador";

  $("#profile-form").onsubmit = (e) => {
    e.preventDefault();
    const u = storage.getCurrentUser() || {};
    u.name = $("#profile-name-input").value.trim() || u.name;
    u.email = $("#profile-email").value.trim() || u.email;
    u.doc = $("#profile-doc").value.trim() || u.doc;
    storage.setCurrentUser(u);
    toast("Perfil atualizado.");
    render();
  };
  btn.onclick = () => {
    const u = storage.getCurrentUser() || {};
    u.role = u.role === "provider" ? "company" : "provider";
    storage.setCurrentUser(u);
    toast(`Papel alterado para ${u.role === "provider" ? "prestador" : "empresa"}.`);
    render();
  };
}

/* ---------- Login ---------- */
function renderLogin() {
  $("#login-form").onsubmit = (e) => {
    e.preventDefault();
    const email = $("#login-email").value.trim();
    const users = storage.getUsers();
    const user = users.find((u) => u.email === email);
    if (user) {
      storage.setCurrentUser(user);
      toast(`Bem-vindo(a), ${user.name}`);
      navigate("dashboard");
    } else {
      toast("Usuário não encontrado. Tente como convidado.", "danger");
    }
  };
}

/* ---------- BDD results ---------- */
function renderBdd() {
  const container = $("#bdd-results");
  const btn = $("#btn-run-bdd");
  const syncBtn = $("#btn-sync-now");
  if (syncBtn) syncBtn.onclick = async () => {
    try {
      const mod = await import("./supabase.js");
      const ok = await mod.forceSync();
      toast(ok ? "Dados enviados ao Supabase." : "Falha ao sincronizar. Veja o status no topo.", ok ? "success" : "danger");
    } catch (e) {
      toast("Supabase não configurado neste ambiente.", "danger");
    }
  };

  btn.onclick = async () => {
    // limpa storage e reseed para scenarios isolados
    localStorage.clear();
    // re-seed via storage constructor
    // (storage já é singleton; recria dados mínimos)
    storage._seed();

    const results = [];
    for (const feature of [userAuthFeature, orderCreateFeature, orderExecutionFeature, paymentFiscalFeature, providerOnboardingFeature, providerProposalFeature, providerExecutionFeature, catalogIntegrityFeature]) {
      results.push(await bdd.run(feature.name, feature.scenarios));
    }

    const summary = bdd.summary();
    let resultsEl = container.querySelector("#bdd-results-list");
    if (!resultsEl) {
      resultsEl = document.createElement("div");
      resultsEl.id = "bdd-results-list";
      container.appendChild(resultsEl);
    }
    resultsEl.innerHTML = `
      <div class="stat-card" style="text-align:center;">
        <div class="stat-value">${summary.passed}/${summary.total}</div>
        <div class="stat-label">Scenarios passando</div>
      </div>
      ${results.map((f) => `
        <div class="bdd-feature">
          <div class="bdd-feature-header">${f.name} <span class="badge ${f.failed === 0 ? "badge-success" : "badge-danger"}">${f.passed}/${f.scenarios.length}</span></div>
          ${f.scenarios.map((s) => `
            <div class="bdd-scenario">
              <div class="bdd-scenario-title">${s.name}</div>
              ${s.steps.map((st) => `
                <div class="bdd-step ${st.status}"><span class="kw">${st.type.toUpperCase()}</span> ${st.name} ${st.error ? `<span style="font-size:var(--text-xs);opacity:.6">— ${st.error}</span>` : ""}</div>
              `).join("")}
              ${s.error ? `<div style="color:var(--color-danger);font-size:var(--text-xs);margin-top:var(--space-1)">Erro: ${s.error.message}</div>` : ""}
            </div>
          `).join("")}
        </div>
      `).join("")}
    `;
    toast(`BDD concluído: ${summary.passed}/${summary.total} scenarios passando.`);
  };

  // Painel de dados de amostra (QA / transparência do mock)
  const counts = [
    ["Usuários", storage.getUsers().length],
    ["Prestadores", storage.getProviders().length],
    ["Pedidos", storage.getOrders().length],
    ["Propostas", storage.getProposals().length],
    ["Pagamentos", storage.getPayments().length],
    ["Notas", storage.getFiscalNotes().length],
    ["Catálogo", storage.getCatalog().length],
    ["Avaliações", storage.getReviews().length],
    ["Eventos", storage.getAuditTrail().length],
  ];
  const dataset = `<div class="stats-grid" id="dataset-stats">
    ${counts.map(([label, n]) => `<div class="stat-card"><div class="stat-value">${n}</div><div class="stat-label">${label}</div></div>`).join("")}
  </div>`;

  if (!container.querySelector("#dataset-stats")) {
    container.insertAdjacentHTML("afterbegin", dataset);
  }
  if (!container.querySelector(".bdd-feature")) {
    container.insertAdjacentHTML("beforeend", `<div class="empty-state"><div class="empty-icon">🧪</div><div>Clique em "Executar todos os scenarios" para validar o comportamento do protótipo.</div></div>`);
  }
}

/* aceitar pedido (fluxo E5/E6 simulado) */
window.appAcceptOrder = (id) => {
  const order = storage.getOrder(id);
  if (!order) return;
  const budget = order.budget;
  const commission = budget * state.commissionRate;
  const net = budget - commission;

  storage.updateOrder(id, { status: "PAGO_LIQUIDADO", paymentStatus: "LIBERADO" });
  storage.addPayment({ orderId: id, amount: net, status: "LIBERADO", type: "PRESTADOR", createdAt: new Date().toISOString() });
  storage.addPayment({ orderId: id, amount: commission, status: "LIBERADO", type: "COMISSAO_PLATAFORMA", createdAt: new Date().toISOString() });
  storage.addFiscalNote({ orderId: id, type: "NFS-e prestador", amount: net, status: "AUTORIZADA", issuedAt: new Date().toISOString() });
  storage.addFiscalNote({ orderId: id, type: "NFS-e comissão", amount: commission, status: "AUTORIZADA", issuedAt: new Date().toISOString() });

  toast("Pagamento liberado e notas fiscais emitidas.");
  currentOrderId = id;
  render();
};

window.appNavigate = (route, id) => {
  currentOrderId = id;
  navigate(route);
};

/* ==========================================================================
   ÁREA DO PRESTADOR
   ========================================================================== */
function currentProviderId() {
  const u = storage.getCurrentUser();
  return u ? u.id : null;
}

/* ---------- Painel do prestador ---------- */
function renderProviderDashboard() {
  const pid = currentProviderId();
  const myJobs = storage.getOrders().filter((o) => o.providerId === pid);
  const active = myJobs.filter((o) => ["EM_EXECUCAO", "EM_ACEITE"].includes(o.status));
  const myPayments = storage.getPayments().filter((p) => p.type === "PRESTADOR" && p.status === "LIBERADO");
  const totalEarned = myPayments.reduce((s, p) => s + p.amount, 0);
  const myProposals = storage.getProposalsByProvider(pid);
  const pendingProps = myProposals.filter((p) => p.status === "ENVIADA").length;

  $("#provider-stats").innerHTML = `
    <div class="stat-card"><div class="stat-value">${active.length}</div><div class="stat-label">Trabalhos ativos</div></div>
    <div class="stat-card"><div class="stat-value">${pendingProps}</div><div class="stat-label">Propostas enviadas</div></div>
    <div class="stat-card"><div class="stat-value">${formatMoney(totalEarned)}</div><div class="stat-label">Total recebido</div></div>
    <div class="stat-card"><div class="stat-value">${myJobs.filter((o) => o.status === "CONCLUIDO").length}</div><div class="stat-label">Concluídos</div></div>
  `;

  const activeEl = $("#provider-active-jobs");
  if (active.length === 0) {
    activeEl.innerHTML = `<div class="provider-empty">Nenhum trabalho ativo. Envie propostas nas <a href="#" class="link" data-route="opportunities">oportunidades</a>.</div>`;
    bindRouteLinks(activeEl);
  } else {
    activeEl.innerHTML = `<table><thead><tr><th>Pedido</th><th>Status</th><th>Valor</th></tr></thead><tbody>
      ${active.map((o) => `<tr>
        <td><strong>${o.title}</strong></td>
        <td><span class="badge badge-warning">${o.status.replace(/_/g, " ")}</span></td>
        <td>${formatMoney(o.budget)}</td>
      </tr>`).join("")}
    </tbody></table>`;
  }

  const payEl = $("#provider-recent-payments");
  if (myPayments.length === 0) {
    payEl.innerHTML = `<div class="provider-empty">Nenhum recebimento ainda.</div>`;
  } else {
    payEl.innerHTML = myPayments.slice().reverse().slice(0, 5).map((p) => `
      <div class="kv"><span class="k">#${(p.orderId || "").slice(-4)}</span><span class="v" style="color:rgb(var(--color-success-rgb))">+ ${formatMoney(p.amount)}</span></div>
    `).join("");
  }
}

/* ---------- Oportunidades ---------- */
let oppFilter = "todas";
function renderOpportunities() {
  const pid = currentProviderId();
  const filters = $("#opportunities-filters");
  const cats = [["todas", "Todas"], ["tecnologia", "Tecnologia"], ["design", "Design"], ["marketing", "Marketing"], ["reforma", "Reformas"], ["consultoria", "Consultoria"]];
  filters.innerHTML = cats.map(([val, label]) =>
    `<button class="filter-chip ${oppFilter === val ? "active" : ""}" data-cat="${val}">${label}</button>`
  ).join("");
  $$("#opportunities-filters .filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => { oppFilter = chip.dataset.cat; renderOpportunities(); });
  });

  const open = storage.getOrders().filter((o) => ["PUBLICADO", "RASCUNHO", "PROPOSTA"].includes(o.status));
  const filtered = oppFilter === "todas" ? open : open.filter((o) => o.category === oppFilter);
  const list = $("#opportunities-list");

  if (filtered.length === 0) {
    list.innerHTML = `<div class="provider-empty">Nenhuma oportunidade disponível nesta categoria.</div>`;
    return;
  }

  list.innerHTML = filtered.map((o) => {
    const existing = pid ? storage.getProposalByOrder(o.id, pid) : null;
    return `
      <div class="opportunity-card">
        <div>
          <div class="opportunity-title">${o.title}</div>
          <div class="opportunity-meta">${o.category} • ${o.deadline} dias úteis • ${o.milestones ? o.milestones.length : 0} marcos</div>
          <div class="opportunity-meta">${o.scope || ""}</div>
        </div>
        <div class="opportunity-budget">
          <div class="value">${formatMoney(o.budget)}</div>
          <div class="label">orçamento</div>
        </div>
        <div class="opportunity-actions">
          ${existing
            ? `<span class="badge badge-proposal">Proposta enviada</span>`
            : `<button class="btn btn-primary btn-sm" onclick="appSendProposal('${o.id}')">Enviar proposta</button>`}
        </div>
      </div>`;
  }).join("");
}

/* ---------- Meus trabalhos ---------- */
function renderMyJobs() {
  const pid = currentProviderId();
  const jobs = storage.getOrders().filter((o) => o.providerId === pid);
  const list = $("#my-jobs-list");
  if (jobs.length === 0) {
    list.innerHTML = `<div class="provider-empty">Você ainda não tem trabalhos contratados. Envie propostas nas <a href="#" class="link" data-route="opportunities">oportunidades</a>.</div>`;
    bindRouteLinks(list);
    return;
  }
  list.innerHTML = jobs.map((o) => `
    <div class="job-card">
      <div class="job-head">
        <div>
          <div class="job-title">${o.title}</div>
          <div class="opportunity-meta">${o.category} • ${formatMoney(o.budget)}</div>
        </div>
        <span class="badge ${o.status === "CONCLUIDO" ? "badge-success" : "badge-warning"}">${o.status.replace(/_/g, " ")}</span>
      </div>
      ${(o.milestones || []).map((m, i) => `
        <div class="job-milestone">
          <div class="ms-info">
            <span class="ms-name">${i + 1}. ${m.name}</span>
            <span class="ms-crit">${m.criteria}</span>
          </div>
          ${m.status === "PENDENTE"
            ? `<button class="btn btn-outline btn-sm" onclick="appDeliverMilestone('${o.id}', ${i})">Enviar evidência</button>`
            : `<span class="badge ${m.status === "APROVADO" ? "badge-success" : "badge-warning"}">${m.status}</span>`}
        </div>
      `).join("")}
    </div>
  `).join("");
}

/* ---------- Ganhos ---------- */
function renderEarnings() {
  const pid = currentProviderId();
  const myPayments = storage.getPayments().filter((p) => p.type === "PRESTADOR");
  const total = myPayments.reduce((s, p) => s + p.amount, 0);
  const count = myPayments.length;

  $("#earnings-summary").innerHTML = `
    <div class="stat-card"><div class="stat-value">${formatMoney(total)}</div><div class="stat-label">Total recebido</div></div>
    <div class="stat-card"><div class="stat-value">${count}</div><div class="stat-label">Recebimentos</div></div>
  `;

  const list = $("#earnings-list");
  if (myPayments.length === 0) {
    list.innerHTML = `<div class="provider-empty">Nenhum recebimento ainda. Seus ganhos aparecem aqui após o aceite de cada pedido.</div>`;
    return;
  }
  list.innerHTML = `<table><thead><tr><th>Pedido</th><th>Status</th><th>Valor líquido</th></tr></thead><tbody>
    ${myPayments.slice().reverse().map((p) => `<tr>
      <td>#${(p.orderId || "").slice(-4)}</td>
      <td><span class="badge badge-success">${p.status}</span></td>
      <td>${formatMoney(p.amount)}</td>
    </tr>`).join("")}
  </tbody></table>`;
}

/* ---------- Notas fiscais (prestador) ---------- */
function renderFiscal() {
  const notes = storage.getFiscalNotes().filter((n) => n.type === "NFS-e prestador");
  const list = $("#fiscal-list");
  if (notes.length === 0) {
    list.innerHTML = `<div class="provider-empty">Nenhuma nota fiscal emitida ainda. As NFS-e aparecem aqui após cada pagamento liberado.</div>`;
    return;
  }
  list.innerHTML = notes.slice().reverse().map((n) => `
    <div class="opportunity-card">
      <div>
        <div class="opportunity-title">${n.type}</div>
        <div class="opportunity-meta">Pedido #${(n.orderId || "").slice(-4)} • ${new Date(n.issuedAt).toLocaleDateString("pt-BR")}</div>
      </div>
      <div class="opportunity-budget">
        <div class="value">${formatMoney(n.amount)}</div>
        <div class="label">valor</div>
      </div>
      <div class="opportunity-actions">
        <span class="badge badge-success">${n.status}</span>
      </div>
    </div>
  `).join("");
}

/* ---------- Perfil KYC do prestador ---------- */
function renderProviderProfile() {
  const u = storage.getCurrentUser() || {};
  $("#pp-name").textContent = u.name || "Prestador";
  $("#pp-avatar").textContent = (u.name || "U").split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
  const complete = Boolean(u.doc && u.taxRegime && u.bank);
  $("#pp-status").textContent = complete ? "Perfil completo ✓" : "Perfil incompleto";
  $("#pp-name-input").value = u.name || "";
  $("#pp-doc").value = u.doc || "";
  $("#pp-municipal").value = u.municipal || "";
  $("#pp-tax").value = u.taxRegime || "";
  $("#pp-bank").value = u.bank || "";
  $("#pp-email").value = u.email || "";

  $("#provider-profile-form").onsubmit = (e) => {
    e.preventDefault();
    const cur = storage.getCurrentUser() || { id: "u2", role: "provider" };
    cur.name = $("#pp-name-input").value.trim() || cur.name;
    cur.doc = $("#pp-doc").value.trim();
    cur.municipal = $("#pp-municipal").value.trim();
    cur.taxRegime = $("#pp-tax").value;
    cur.bank = $("#pp-bank").value.trim();
    cur.email = $("#pp-email").value.trim();
    cur.role = "provider";
    cur.kycComplete = Boolean(cur.doc && cur.taxRegime && cur.bank);
    storage.setCurrentUser(cur);
    toast(cur.kycComplete ? "Perfil salvo. Você já pode enviar propostas!" : "Perfil salvo. Complete os campos obrigatórios para contratar.");
    render();
  };
}

/* ---------- Ações do prestador (globais p/ onclick) ---------- */
window.appSendProposal = (orderId) => {
  const u = storage.getCurrentUser();
  if (!u || !u.kycComplete) {
    toast("Complete seu perfil KYC antes de enviar propostas.", "danger");
    navigate("provider-profile");
    return;
  }
  const order = storage.getOrder(orderId);
  if (!order) return;
  if (storage.getProposalByOrder(orderId, u.id)) {
    toast("Você já enviou proposta para este pedido.", "danger");
    return;
  }
  const amount = order.budget; // no protótipo, proposta = orçamento
  storage.addProposal({
    id: "prop_" + Date.now(),
    orderId, providerId: u.id, amount,
    message: "Proposta enviada pelo protótipo.",
    status: "ENVIADA",
    createdAt: new Date().toISOString(),
  });
  // pedido vai para PROPOSTA
  storage.updateOrder(orderId, { status: "PROPOSTA" });
  toast("Proposta enviada com sucesso!");
  render();
};

window.appDeliverMilestone = (orderId, index) => {
  const order = storage.getOrder(orderId);
  if (!order) return;
  const evidence = "evidencia-" + (index + 1) + ".pdf";
  order.milestones[index].status = "ENTREGUE";
  order.milestones[index].evidence = evidence;
  // se todos entregues, vai para EM_ACEITE
  const allDelivered = order.milestones.every((m) => m.status === "ENTREGUE" || m.status === "APROVADO");
  storage.updateOrder(orderId, { milestones: order.milestones, status: allDelivered ? "EM_ACEITE" : order.status });
  toast("Evidência enviada. Aguardando aprovação da empresa.");
  render();
};

/* re-vincula links [data-route] dentro de um elemento (para conteúdo dinâmico) */
function bindRouteLinks(root) {
  $$("[data-route]", root).forEach((el) => {
    if (el.dataset.bound) return;
    el.dataset.bound = "1";
    el.addEventListener("click", (e) => { e.preventDefault(); navigate(el.dataset.route); });
  });
}

/* entra na área do prestador como usuário demo (u2) */
window.appEnterProvider = () => {
  const users = storage.getUsers();
  const provider = users.find((u) => u.id === "u2") || { id: "u2", name: "Carlos Tech", email: "carlos@dev.com.br", doc: "123.456.789-00", role: "provider" };
  provider.role = "provider";
  storage.setCurrentUser(provider);
  toast(`Bem-vindo(a), ${provider.name} (prestador)`);
  navigate("provider-dashboard");
};

/* ==========================================================================
   Inicialização
   ========================================================================== */
function init() {
  registerBddSteps();

  // Status de sincronização Supabase (quando disponível)
  const syncEl = $("#sync-status");
  const syncDot = $("#sync-dot");
  const syncLabel = $("#sync-label");
  const applySyncStatus = (s) => {
    if (!syncEl) return;
    syncEl.className = `sync-status ${s.status}`;
    const map = { idle: "Local", connecting: "Conectando…", pending: "Sincronizando…", online: "Sincronizado", error: "Offline", offline: "Offline" };
    syncLabel.textContent = map[s.status] || s.status;
    syncEl.title = s.error || `Supabase — ${syncLabel.textContent}`;
  };
  window.addEventListener("fs:sync-status", (e) => applySyncStatus(e.detail));
  if (syncEl) syncEl.addEventListener("click", () => window.open("https://supabase.com/dashboard/project/zasqvbfvrkdkzhtcfwcv/sql", "_blank", "noopener"));
  import("./supabase.js").then((mod) => {
    mod.onStatusChange(applySyncStatus);
    applySyncStatus(mod.getStatus());
  }).catch(() => syncLabel.textContent = "Local");

  // Menu integrado no header
  const toggle = $("#nav-toggle");
  const drawer = $("#main-nav");
  const backdrop = $(".drawer-backdrop");
  const header = $("#shell-header");

  function openDrawer() {
    header.classList.add("is-menu-open");
    drawer.setAttribute("aria-hidden", "false");
    toggle.setAttribute("aria-expanded", "true");
  }
  function closeDrawer() {
    header.classList.remove("is-menu-open");
    drawer.setAttribute("aria-hidden", window.innerWidth < 640 ? "true" : "false");
    toggle.setAttribute("aria-expanded", "false");
  }
  closeDrawerRef = closeDrawer;

  if (toggle) toggle.addEventListener("click", () => (header.classList.contains("is-menu-open") ? closeDrawer() : openDrawer()));
  if (backdrop) backdrop.addEventListener("click", closeDrawer);
  window.addEventListener("resize", () => { if (window.innerWidth >= 640) closeDrawer(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });

  // Marca: sempre leva ao início
  const brand = $(".brand");
  if (brand) brand.addEventListener("click", (e) => { e.preventDefault(); navigate("home"); });

  // Modal close
  $("#modal-close").addEventListener("click", closeModal);
  $("#modal-backdrop").addEventListener("click", closeModal);

  // Router
  window.addEventListener("hashchange", () => {
    const hash = window.location.hash.replace("#", "") || "home";
    if (hash !== state.route) {
      state.route = hash;
      render();
    }
  });

  // inicial
  closeDrawer();
  const hash = window.location.hash.replace("#", "") || "home";
  state.route = hash;
  render();
}

init();
