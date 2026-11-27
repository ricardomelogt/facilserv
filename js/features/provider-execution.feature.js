import { storage } from '../storage.js';
import { assert, assertEqual, assertIncludes } from '../bdd.js';

/**
 * provider-execution.feature.js
 * Épico E4 — Execução e marcos (lado prestador).
 * Fluxo: prestador envia evidência de marco → status ENTREGUE → empresa aprova.
 */
export const providerExecutionFeature = {
  name: "Execução de marcos pelo prestador",
  scenarios: [
    {
      name: "Prestador envia evidência de um marco",
      fn: async ({ given, when, then }) => {
        await given("que o prestador tem um trabalho contratado com marco pendente", () => {
          storage.setCurrentUser({ id: "u2", name: "Carlos Tech", role: "provider", kycComplete: true });
          storage.addOrder({
            id: "ord_job", title: "Landing page", status: "EM_EXECUCAO", providerId: "u2",
            milestones: [{ name: "Layout", criteria: "Figma aprovado", status: "PENDENTE", evidence: null }],
          });
        });

        await when("ele anexa a evidência e marca o marco como entregue", () => {
          const order = storage.getOrder("ord_job");
          order.milestones[0].status = "ENTREGUE";
          order.milestones[0].evidence = "figma-v1.pdf";
          storage.updateOrder("ord_job", { milestones: order.milestones });
        });

        await then("o marco deve constar como ENTREGUE com evidência", () => {
          const order = storage.getOrder("ord_job");
          assertEqual(order.milestones[0].status, "ENTREGUE");
          assertEqual(order.milestones[0].evidence, "figma-v1.pdf");
        });
      },
    },
    {
      name: "Todos os marcos entregues mantêm o pedido aguardando aceite",
      fn: async ({ given, when, then }) => {
        await given("que todos os marcos foram entregues", () => {
          storage.addOrder({
            id: "ord_done", status: "EM_EXECUCAO", providerId: "u2",
            milestones: [
              { name: "M1", status: "ENTREGUE", evidence: "a.pdf" },
              { name: "M2", status: "ENTREGUE", evidence: "b.pdf" },
            ],
          });
        });

        await when("o sistema verifica as entregas", () => {
          const order = storage.getOrder("ord_done");
          const allDelivered = order.milestones.every((m) => m.status === "ENTREGUE");
          if (allDelivered) storage.updateOrder("ord_done", { status: "EM_ACEITE" });
        });

        await then("o pedido deve ficar aguardando aceite da empresa", () => {
          assertEqual(storage.getOrder("ord_done").status, "EM_ACEITE");
        });
      },
    },
  ],
};