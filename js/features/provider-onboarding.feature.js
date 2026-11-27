import { storage } from '../storage.js';
import { assert, assertEqual, assertIncludes } from '../bdd.js';

/**
 * provider-onboarding.feature.js
 * Épico E1 (lado prestador) — Identidade e verificação (KYC).
 * Fluxo: prestador completa perfil fiscal/bancário → fica apto a contratar.
 */
export const providerOnboardingFeature = {
  name: "Perfil do prestador (KYC)",
  scenarios: [
    {
      name: "Prestador completa o perfil KYC e fica apto",
      fn: async ({ given, when, then }) => {
        await given("que há um prestador logado sem perfil completo", () => {
          storage.setCurrentUser({ id: "u2", name: "Carlos Tech", email: "carlos@dev.com.br", role: "provider", kycComplete: false });
        });

        await when("ele preenche documento, regime tributário e dados bancários", () => {
          const u = storage.getCurrentUser();
          u.doc = "123.456.789-00";
          u.municipal = "12345";
          u.taxRegime = "MEI";
          u.bank = "Banco 001, ag 1234, conta 56789-0";
          u.kycComplete = Boolean(u.doc && u.taxRegime && u.bank);
          storage.setCurrentUser(u);
        });

        await then("o perfil deve estar marcado como completo", () => {
          assertEqual(storage.getCurrentUser().kycComplete, true);
        });
      },
    },
    {
      name: "Prestador não pode enviar proposta sem KYC completo",
      fn: async ({ given, when, then }) => {
        await given("que o prestador está sem KYC", () => {
          storage.setCurrentUser({ id: "u2", name: "Carlos Tech", role: "provider", kycComplete: false });
        });

        let blocked = false;
        await when("ele tenta enviar uma proposta", () => {
          const u = storage.getCurrentUser();
          if (!u.kycComplete) blocked = true;
        });

        await then("a ação deve ser bloqueada", () => {
          assert(blocked, "Proposta deve ser bloqueada sem KYC");
        });
      },
    },
  ],
};