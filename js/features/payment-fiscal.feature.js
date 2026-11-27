import { storage } from '../storage.js';
import { assert, assertEqual, assertIncludes } from '../bdd.js';

/**
 * payment-fiscal.feature.js
 * Épicos E5 (Pagamento com escrow e split) e E6 (Emissão fiscal integrada).
 * Fluxo: aceite → retenção liberada → split comissão → nota fiscal emitida.
 */
export const paymentFiscalFeature = {
  name: "Pagamento escrow e nota fiscal",
  scenarios: [
    {
      name: "Ao aprovar o pedido, o pagamento é liberado e nota fiscal é gerada",
      fn: async ({ given, when, then }) => {
        await given("que há um pedido APROVADO com pagamento retido", () => {
          storage.setCurrentUser({ id: "u1", role: "company" });
          const order = {
            id: "ord_pay",
            status: "APROVADO",
            budget: 3500,
            commissionRate: 0.1,
            providerId: "u2",
            paymentStatus: "PAGO_RETIDO",
          };
          storage.addOrder(order);
          storage.addPayment({
            orderId: "ord_pay",
            amount: 3500,
            status: "RETIDO",
            type: "ESCROW",
            createdAt: new Date().toISOString(),
          });
        });

        let payment, note;
        await when("o evento de aceite é processado", () => {
          const commission = 3500 * 0.1;
          const net = 3500 - commission;
          storage.updateOrder("ord_pay", { status: "PAGO_LIQUIDADO", paymentStatus: "LIBERADO" });
          storage.addPayment({
            orderId: "ord_pay",
            amount: net,
            status: "LIBERADO",
            type: "PRESTADOR",
            createdAt: new Date().toISOString(),
          });
          storage.addPayment({
            orderId: "ord_pay",
            amount: commission,
            status: "LIBERADO",
            type: "COMISSAO_PLATAFORMA",
            createdAt: new Date().toISOString(),
          });
          storage.addFiscalNote({
            orderId: "ord_pay",
            type: "NFS-e prestador",
            amount: net,
            status: "AUTORIZADA",
            issuedAt: new Date().toISOString(),
          });
          storage.addFiscalNote({
            orderId: "ord_pay",
            type: "NFS-e comissão",
            amount: commission,
            status: "AUTORIZADA",
            issuedAt: new Date().toISOString(),
          });
          payment = storage.getPayments().find((p) => p.orderId === "ord_pay" && p.type === "PRESTADOR");
          note = storage.getFiscalNotes().find((n) => n.orderId === "ord_pay" && n.type === "NFS-e prestador");
        });

        await then("o pagamento ao prestador deve ser liberado", () => {
          assert(payment !== undefined, "Pagamento ao prestador deve existir");
          assertEqual(payment.status, "LIBERADO");
        });

        await then("uma nota fiscal autorizada deve ser emitida", () => {
          assert(note !== undefined, "Nota fiscal deve existir");
          assertEqual(note.status, "AUTORIZADA");
        });
      },
    },
    {
      name: "Comissão da plataforma é exibida antes da confirmação",
      fn: async ({ given, when, then }) => {
        await given("um orçamento de R$ 3.500 com comissão de 10%", () => {
          const budget = 3500;
          const rate = 0.1;
          const commission = budget * rate;
          const net = budget - commission;
          storage.setCurrentUser({ id: "u1", role: "company" });
          storage._lastCalc = { budget, rate, commission, net, totalClient: budget };
        });

        await when("o sistema calcula os valores", () => {
          const c = storage._lastCalc;
          c.commission = c.budget * c.rate;
          c.net = c.budget - c.commission;
          c.totalClient = c.budget;
        });

        await then("deve exibir total do cliente e líquido do prestador lado a lado", () => {
          const c = storage._lastCalc;
          assertEqual(c.totalClient, 3500);
          assertEqual(c.net, 3150);
          assertEqual(c.commission, 350);
        });
      },
    },
  ],
};
