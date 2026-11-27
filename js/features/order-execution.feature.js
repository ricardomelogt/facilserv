import { storage } from '../storage.js';
import { assert, assertEqual, assertIncludes } from '../bdd.js';

/**
 * order-execution.feature.js
 * Épico E4 — Execução, marcos e aceite.
 * Fluxo: prestador executa marcos com evidência → empresa aprova → autoaceite por SLA.
 */
export const orderExecutionFeature = {
  name: "Execução e aceite de marcos",
  scenarios: [
    {
      name: "Prestador entrega um marco com evidência e empresa aprova",
      fn: async ({ given, when, then }) => {
        await given("que há um pedido contratado com um marco pendente", () => {
          storage.setCurrentUser({ id: "u1", name: "Ana Silva", role: "company" });
          const order = {
            id: "ord_exec",
            companyId: "u1",
            providerId: "u2",
            title: "Landing page",
            status: "EM_EXECUCAO",
            milestones: [
              { name: "Layout", criteria: "Figma aprovado", status: "PENDENTE", evidence: null },
            ],
          };
          storage.addOrder(order);
        });

        let delivered;
        await when("o prestador envia evidência do marco", () => {
          const order = storage.getOrder("ord_exec");
          order.milestones[0].status = "ENTREGUE";
          order.milestones[0].evidence = "figma-link.pdf";
          storage.updateOrder("ord_exec", { milestones: order.milestones });
          delivered = order.milestones[0];
        });

        await when("a empresa aprova o marco", () => {
          const order = storage.getOrder("ord_exec");
          order.milestones[0].status = "APROVADO";
          storage.updateOrder("ord_exec", { milestones: order.milestones });
        });

        await then("o status do marco deve ser APROVADO", () => {
          const order = storage.getOrder("ord_exec");
          assertEqual(order.milestones[0].status, "APROVADO");
          assertEqual(order.milestones[0].evidence, "figma-link.pdf");
        });
      },
    },
    {
      name: "Pedido avança para APROVADO quando todos os marcos são aprovados",
      fn: async ({ given, when, then }) => {
        await given("que todos os marcos estão aprovados", () => {
          const order = {
            id: "ord_all",
            status: "EM_ACEITE",
            milestones: [
              { name: "M1", status: "APROVADO" },
              { name: "M2", status: "APROVADO" },
            ],
          };
          storage.addOrder(order);
        });

        await when("o sistema verifica a conclusão", () => {
          const order = storage.getOrder("ord_all");
          const allApproved = order.milestones.every((m) => m.status === "APROVADO");
          if (allApproved) {
            storage.updateOrder("ord_all", { status: "APROVADO" });
          }
        });

        await then("o pedido deve ficar com status APROVADO", () => {
          assertEqual(storage.getOrder("ord_all").status, "APROVADO");
        });
      },
    },
  ],
};
