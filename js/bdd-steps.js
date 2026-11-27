/**
 * bdd-steps.js
 * Registro centralizado dos passos Given/When/Then.
 * Separado do app.js para permitir execução/teste do BDD em Node (QA),
 * sem depender de DOM/window.
 */
export function registerSteps(bdd, storage) {
  /* --- Dados / storage --- */
  bdd.register("que não há usuário logado", () => storage.clearCurrentUser());
  bdd.register("que há um usuário empresa logado", () =>
    storage.setCurrentUser({ id: "u1", name: "Ana Silva", email: "ana@empresa.com.br", role: "company" })
  );
  bdd.register("que há um usuário logado como empresa", () =>
    storage.setCurrentUser({ id: "u1", name: "Ana Silva", email: "ana@empresa.com.br", role: "company" })
  );
  bdd.register("que o formulário está vazio", () => {});
  bdd.register("que há um pedido contratado com um marco pendente", () => {
    storage.setCurrentUser({ id: "u1", name: "Ana Silva", role: "company" });
    storage.addOrder({
      id: "ord_exec",
      companyId: "u1",
      providerId: "u2",
      title: "Landing page",
      status: "EM_EXECUCAO",
      milestones: [{ name: "Layout", criteria: "Figma aprovado", status: "PENDENTE", evidence: null }],
    });
  });
  bdd.register("que todos os marcos estão aprovados", () => {
    storage.addOrder({ id: "ord_all", status: "EM_ACEITE", milestones: [{ name: "M1", status: "APROVADO" }, { name: "M2", status: "APROVADO" }] });
  });
  bdd.register("que há um pedido APROVADO com pagamento retido", () => {
    storage.setCurrentUser({ id: "u1", role: "company" });
    storage.addOrder({ id: "ord_pay", status: "APROVADO", budget: 3500, commissionRate: 0.1, providerId: "u2", paymentStatus: "PAGO_RETIDO" });
    storage.addPayment({ orderId: "ord_pay", amount: 3500, status: "RETIDO", type: "ESCROW", createdAt: new Date().toISOString() });
  });
  bdd.register("um orçamento de R$ 3.500 com comissão de 10%", () => {
    storage.setCurrentUser({ id: "u1", role: "company" });
    storage._lastCalc = { budget: 3500, rate: 0.1 };
  });

  /* --- Ações --- */
  bdd.register("o usuário acessa a página inicial como convidado", () => {
    storage.setCurrentUser({ id: "guest", name: "Convidado", email: "guest@local", role: "company" });
  });
  bdd.register("o usuário altera o papel para prestador", () => {
    const u = storage.getCurrentUser();
    u.role = "provider";
    storage.setCurrentUser(u);
  });
  bdd.register("ela preenche categoria, título, escopo, orçamento, prazo e marcos", () => {
    storage.addOrder({
      id: "ord_created",
      companyId: "u1",
      category: "tecnologia",
      title: "Desenvolvimento de landing page",
      scope: "Página responsiva com formulário de contato.",
      budget: 3500,
      deadline: 7,
      status: "RASCUNHO",
      milestones: [
        { name: "Layout aprovado", criteria: "Layout no Figma aprovado", status: "PENDENTE", evidence: null },
        { name: "Entrega final", criteria: "Código entregue e funcional", status: "PENDENTE", evidence: null },
      ],
      createdAt: new Date().toISOString(),
    });
  });
  bdd.register("tentamos criar um pedido sem título", () => {
    const order = { id: "ord_bad", title: "", budget: 1000, deadline: 5, milestones: [] };
    if (!order.title) throw new Error("Título obrigatório");
  });
  bdd.register("o prestador envia evidência do marco", () => {
    const order = storage.getOrder("ord_exec");
    order.milestones[0].status = "ENTREGUE";
    order.milestones[0].evidence = "figma-link.pdf";
    storage.updateOrder("ord_exec", { milestones: order.milestones });
  });
  bdd.register("a empresa aprova o marco", () => {
    const order = storage.getOrder("ord_exec");
    order.milestones[0].status = "APROVADO";
    storage.updateOrder("ord_exec", { milestones: order.milestones });
  });
  bdd.register("o sistema verifica a conclusão", () => {
    const order = storage.getOrder("ord_all");
    if (order.milestones.every((m) => m.status === "APROVADO")) storage.updateOrder("ord_all", { status: "APROVADO" });
  });
  bdd.register("o evento de aceite é processado", () => {
    const budget = 3500;
    const commission = budget * 0.1;
    const net = budget - commission;
    storage.updateOrder("ord_pay", { status: "PAGO_LIQUIDADO", paymentStatus: "LIBERADO" });
    storage.addPayment({ orderId: "ord_pay", amount: net, status: "LIBERADO", type: "PRESTADOR", createdAt: new Date().toISOString() });
    storage.addPayment({ orderId: "ord_pay", amount: commission, status: "LIBERADO", type: "COMISSAO_PLATAFORMA", createdAt: new Date().toISOString() });
    storage.addFiscalNote({ orderId: "ord_pay", type: "NFS-e prestador", amount: net, status: "AUTORIZADA", issuedAt: new Date().toISOString() });
    storage.addFiscalNote({ orderId: "ord_pay", type: "NFS-e comissão", amount: commission, status: "AUTORIZADA", issuedAt: new Date().toISOString() });
  });
  bdd.register("o sistema calcula os valores", () => {
    const c = storage._lastCalc;
    c.commission = c.budget * c.rate;
    c.net = c.budget - c.commission;
    c.totalClient = c.budget;
  });

  /* --- Prestador (KYC / propostas / execução) --- */
  bdd.register("que há um prestador logado sem perfil completo", () => {
    storage.setCurrentUser({ id: "u2", name: "Carlos Tech", email: "carlos@dev.com.br", role: "provider", kycComplete: false });
  });
  bdd.register("ele preenche documento, regime tributário e dados bancários", () => {
    const u = storage.getCurrentUser();
    u.doc = "123.456.789-00"; u.municipal = "12345"; u.taxRegime = "MEI";
    u.bank = "Banco 001, ag 1234, conta 56789-0";
    u.kycComplete = Boolean(u.doc && u.taxRegime && u.bank);
    storage.setCurrentUser(u);
  });
  bdd.register("que o prestador está sem KYC", () => {
    storage.setCurrentUser({ id: "u2", name: "Carlos Tech", role: "provider", kycComplete: false });
  });
  bdd.register("ele tenta enviar uma proposta", () => {
    const u = storage.getCurrentUser();
    if (!u.kycComplete) throw new Error("KYC incompleto");
  });
  bdd.register("que há um pedido publicado e um prestador com KYC", () => {
    storage.setCurrentUser({ id: "u2", name: "Carlos Tech", role: "provider", kycComplete: true });
    if (!storage.getOrder("ord_op1")) storage.addOrder({ id: "ord_op1", title: "Site", status: "PUBLICADO", budget: 3000, category: "tecnologia", milestones: [] });
  });
  bdd.register("o prestador envia uma proposta com valor e mensagem", () => {
    storage.addProposal({ id: "prop_1", orderId: "ord_op1", providerId: "u2", amount: 2800, message: "Entrego em 12 dias úteis.", status: "ENVIADA", createdAt: new Date().toISOString() });
  });
  bdd.register("que já existe uma proposta do prestador ao pedido", () => {
    storage.setCurrentUser({ id: "u2", role: "provider", kycComplete: true });
    if (!storage.getProposalByOrder("ord_op1", "u2")) storage.addProposal({ id: "prop_dup", orderId: "ord_op1", providerId: "u2", amount: 2800, status: "ENVIADA", createdAt: new Date().toISOString() });
  });
  bdd.register("o prestador tenta enviar outra proposta ao mesmo pedido", () => {
    const exists = storage.getProposalByOrder("ord_op1", "u2");
    if (exists) throw new Error("Proposta duplicada");
  });
  bdd.register("que o prestador tem um trabalho contratado com marco pendente", () => {
    storage.setCurrentUser({ id: "u2", name: "Carlos Tech", role: "provider", kycComplete: true });
    storage.addOrder({ id: "ord_job", title: "Landing page", status: "EM_EXECUCAO", providerId: "u2", milestones: [{ name: "Layout", criteria: "Figma aprovado", status: "PENDENTE", evidence: null }] });
  });
  bdd.register("ele anexa a evidência e marca o marco como entregue", () => {
    const order = storage.getOrder("ord_job");
    order.milestones[0].status = "ENTREGUE"; order.milestones[0].evidence = "figma-v1.pdf";
    storage.updateOrder("ord_job", { milestones: order.milestones });
  });
  bdd.register("que todos os marcos foram entregues", () => {
    storage.addOrder({ id: "ord_done", status: "EM_EXECUCAO", providerId: "u2", milestones: [{ name: "M1", status: "ENTREGUE", evidence: "a.pdf" }, { name: "M2", status: "ENTREGUE", evidence: "b.pdf" }] });
  });
  bdd.register("o sistema verifica as entregas", () => {
    const order = storage.getOrder("ord_done");
    if (order.milestones.every((m) => m.status === "ENTREGUE")) storage.updateOrder("ord_done", { status: "EM_ACEITE" });
  });

  /* --- Integridade do catálogo --- */
  bdd.register("que o catálogo e os prestadores estão carregados", () => {
    if (!storage.getCatalog().length || !storage.getProviders().length) throw new Error("Dados não carregados");
  });
  bdd.register("o sistema valida a integridade referencial", () => {
    const r = storage.catalogIntegrity();
    if (r.orphans.length) throw new Error(`Órfãos: ${r.orphans.join(", ")}`);
  });
  bdd.register("que tentamos adicionar um serviço sem prestador", () => {});
  bdd.register("o serviço é submetido sem providerId válido", () => {
    storage.addCatalogItem({ id: "cat_invalid", title: "Serviço órfão", providerId: "p_inexistente", price: 100 });
  });
}