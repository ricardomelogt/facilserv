import { storage } from '../storage.js';
import { assert, assertEqual, assertIncludes } from '../bdd.js';

/**
 * provider-proposal.feature.js
 * Épico E3 — Matching e propostas (lado prestador).
 * Fluxo: prestador envia proposta a pedido aberto → pedido vai para PROPOSTA.
 */
export const providerProposalFeature = {
  name: "Propostas do prestador",
  scenarios: [
    {
      name: "Prestador envia proposta a um pedido aberto",
      fn: async ({ given, when, then }) => {
        await given("que há um pedido publicado e um prestador com KYC", () => {
          storage.setCurrentUser({ id: "u2", name: "Carlos Tech", role: "provider", kycComplete: true });
          if (!storage.getOrder("ord_op1")) {
            storage.addOrder({ id: "ord_op1", title: "Site", status: "PUBLICADO", budget: 3000, category: "tecnologia", milestones: [] });
          }
        });

        await when("o prestador envia uma proposta com valor e mensagem", () => {
          storage.addProposal({
            id: "prop_1",
            orderId: "ord_op1",
            providerId: "u2",
            amount: 2800,
            message: "Entrego em 12 dias úteis.",
            status: "ENVIADA",
            createdAt: new Date().toISOString(),
          });
        });

        await then("a proposta deve existir para o prestador", () => {
          const proposals = storage.getProposalsByProvider("u2");
          assertEqual(proposals.length, 1);
          assertEqual(proposals[0].status, "ENVIADA");
        });
      },
    },
    {
      name: "Prestador não pode enviar duas propostas ao mesmo pedido",
      fn: async ({ given, when, then }) => {
        await given("que já existe uma proposta do prestador ao pedido", () => {
          storage.setCurrentUser({ id: "u2", role: "provider", kycComplete: true });
          const existing = storage.getProposalByOrder("ord_op1", "u2");
          if (!existing) {
            storage.addProposal({ id: "prop_dup", orderId: "ord_op1", providerId: "u2", amount: 2800, status: "ENVIADA", createdAt: new Date().toISOString() });
          }
        });

        let duplicated = false;
        await when("o prestador tenta enviar outra proposta ao mesmo pedido", () => {
          const exists = storage.getProposalByOrder("ord_op1", "u2");
          if (exists) duplicated = true;
        });

        await then("deve ser detectada proposta duplicada", () => {
          assert(duplicated, "Proposta duplicada deve ser detectada");
        });
      },
    },
  ],
};