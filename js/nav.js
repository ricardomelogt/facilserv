/**
 * nav.js
 * Arquitetura da informação da navegação.
 *
 * Princípios aplicados:
 *  - Itens de 1º nível são HUBS de tarefa (Painel, Operação, Conta...), não uma
 *    lista plana de páginas. Isso reduz a carga cognitiva.
 *  - Páginas correlatas do MESMO domínio viram filhos de um dropdown.
 *  - Ações de alta frequência (ex.: "Criar pedido") NÃO entram no menu: são CTA
 *    contextual no header. Ainda que correlatas a "Meus pedidos", agrupá-las
 *    esconderia a ação principal e prejudicaria o fluxo — decisão de UX.
 *  - "Especificações (BDD)" é ferramenta de QA, não tarefa do usuário final:
 *    fica em Conta/Recursos, discreta, sem competir com o fluxo operacional.
 *  - "Início" (landing) não aparece no menu do app logado: é entry point público.
 */

export const ROUTES = {
  home: { label: "Início", group: "public" },
  how: { label: "Como funciona", group: "help" },
  dashboard: { label: "Painel", group: "company", primary: "Criar pedido", primaryRoute: "new-order" },
  orders: { label: "Meus pedidos", group: "company", primary: "Criar pedido", primaryRoute: "new-order" },
  "new-order": { label: "Criar pedido", group: "company", primary: "Meus pedidos", primaryRoute: "orders" },
  providers: { label: "Prestadores", group: "company", primary: "Criar pedido", primaryRoute: "new-order" },
  catalog: { label: "Catálogo", group: "company", primary: "Pedido sob medida", primaryRoute: "new-order" },
  profile: { label: "Meu perfil", group: "account" },
  "provider-dashboard": { label: "Painel", group: "provider", primary: "Oportunidades", primaryRoute: "opportunities" },
  opportunities: { label: "Oportunidades", group: "provider", primary: "Meus trabalhos", primaryRoute: "my-jobs" },
  "my-jobs": { label: "Meus trabalhos", group: "provider", primary: "Oportunidades", primaryRoute: "opportunities" },
  earnings: { label: "Ganhos", group: "finance" },
  fiscal: { label: "Notas fiscais", group: "finance" },
  "provider-profile": { label: "Meu perfil", group: "account" },
  bdd: { label: "Especificações", group: "dev" },
  login: { label: "Entrar", group: "public" },
};

/* Hierarquia por papel. `children` => dropdown; `route` => link direto. */
const NAV_COMPANY = [
  { id: "hub", label: "Painel", route: "dashboard" },
  {
    id: "operacao", label: "Operação",
    children: [
      { route: "orders", label: "Meus pedidos" },
      { route: "catalog", label: "Catálogo" },
      { route: "providers", label: "Prestadores" },
    ],
  },
  {
    id: "conta", label: "Conta",
    children: [
      { route: "profile", label: "Meu perfil" },
      { route: "how", label: "Como funciona" },
      { route: "bdd", label: "Especificações (BDD)" },
    ],
  },
];

const NAV_PROVIDER = [
  { id: "hub", label: "Painel", route: "provider-dashboard" },
  {
    id: "trabalhos", label: "Trabalhos",
    children: [
      { route: "opportunities", label: "Oportunidades" },
      { route: "my-jobs", label: "Meus trabalhos" },
    ],
  },
  {
    id: "financeiro", label: "Financeiro",
    children: [
      { route: "earnings", label: "Ganhos" },
      { route: "fiscal", label: "Notas fiscais" },
    ],
  },
  {
    id: "conta", label: "Conta",
    children: [
      { route: "provider-profile", label: "Meu perfil" },
      { route: "how", label: "Como funciona" },
      { route: "bdd", label: "Especificações (BDD)" },
    ],
  },
];

export function getRole(user) {
  return user && user.role === "provider" ? "provider" : "company";
}

/**
 * Monta a árvore de navegação com os estados de "current" calculados.
 */
export function buildMenu(role, currentRoute) {
  const tree = role === "provider" ? NAV_PROVIDER : NAV_COMPANY;
  return tree.map((node) => {
    if (node.route) {
      return { ...node, current: node.route === currentRoute };
    }
    const children = node.children.map((child) => ({
      ...child,
      current: child.route === currentRoute,
    }));
    return {
      ...node,
      children,
      current: children.some((c) => c.current),
    };
  });
}

/**
 * Ação principal (CTA) do header — nunca faz parte do menu.
 */
export function getPrimaryAction(currentRoute) {
  const meta = ROUTES[currentRoute];
  if (meta && meta.primary && meta.primaryRoute) {
    return { label: meta.primary, route: meta.primaryRoute };
  }
  return { label: "Criar pedido", route: "new-order" };
}

export function destinationForRole(role) {
  return role === "provider" ? "provider-dashboard" : "dashboard";
}
