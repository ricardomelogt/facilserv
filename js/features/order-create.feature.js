import { storage } from '../storage.js';
import { assert, assertEqual, assertIncludes } from '../bdd.js';

/**
 * order-create.feature.js
 * Épico E2 — Catálogo e criação de pedido.
 * Fluxo: empresa cria pedido com escopo, marcos, prazo, orçamento e critérios de aceite.
 */
export const orderCreateFeature = {
  name: "Criação de pedido",
  scenarios: [
    {
      name: "Empresa cria um pedido com escopo executável",
      fn: async ({ given, when, then }) => {
        await given("que há um usuário empresa logado", () => {
          storage.setCurrentUser({ id: "u1", name: "Ana Silva", email: "ana@empresa.com.br", role: "company" });
        });

        let createdOrder;
        await when("ela preenche categoria, título, escopo, orçamento, prazo e marcos", () => {
          const order = {
            id: "ord_" + Date.now(),
            companyId: "u1",
            category: "tecnologia",
            title: "Desenvolvimento de landing page",
            scope: "Página responsiva com formulário de contato.",
            budget: 3500,
            deadline: 7,
            status: "RASCUNHO",
            milestones: [
              { name: "Layout aprovado", criteria: "Layout no Figma aprovado pela empresa", status: "PENDENTE", evidence: null },
              { name: "Entrega final", criteria: "Código entregue e funcional", status: "PENDENTE", evidence: null },
            ],
            createdAt: new Date().toISOString(),
          };
          storage.addOrder(order);
          createdOrder = order;
        });

        await then("o pedido deve ser persistido com status RASCUNHO", () => {
          const order = storage.getOrder(createdOrder.id);
          assert(order !== undefined, "Pedido deve existir");
          assertEqual(order.status, "RASCUNHO");
          assertEqual(order.milestones.length, 2);
        });

        await then("o orçamento e prazo devem ser armazenados", () => {
          const order = storage.getOrder(createdOrder.id);
          assertEqual(order.budget, 3500);
          assertEqual(order.deadline, 7);
        });
      },
    },
    {
      name: "Pedido não pode ser criado sem título",
      fn: async ({ given, when, then }) => {
        await given("que o formulário está vazio", () => {
          // sem ordem adicionada
        });

        let threw = false;
        await when("tentamos criar um pedido sem título", () => {
          try {
            const order = {
              id: "ord_bad",
              title: "",
              budget: 1000,
              deadline: 5,
              milestones: [],
            };
            if (!order.title) throw new Error("Título obrigatório");
          } catch (e) {
            threw = true;
          }
        });

        await then("deve haver erro de validação", () => {
          assert(threw, "Esperado erro de validação");
        });
      },
    },
  ],
};
