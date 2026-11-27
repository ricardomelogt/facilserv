import { storage } from '../storage.js';
import { assert, assertEqual, assertIncludes } from '../bdd.js';

/**
 * user-auth.feature.js
 * Épico E1 — Identidade e verificação (KYC/KYB simplificado para o protótipo).
 * Fluxo: cadastro/login → sessão ativa → perfil do usuário.
 */
export const userAuthFeature = {
  name: "Identidade e autenticação",
  scenarios: [
    {
      name: "Usuário empresa consegue fazer login como convidado",
      fn: async ({ given, when, then }) => {
        await given("que não há usuário logado", () => {
          storage.clearCurrentUser();
        });

        await when("o usuário acessa a página inicial como convidado", () => {
          // Simula acesso como convidado
          storage.setCurrentUser({ id: "guest", name: "Convidado", email: "guest@local", role: "company" });
        });

        await then("o usuário logado deve ser exibido no chip do cabeçalho", () => {
          const user = storage.getCurrentUser();
          assert(user !== null, "Usuário corrente não deve ser nulo");
          assertEqual(user.role, "company", "Esperado role company");
        });
      },
    },
    {
      name: "Prestador pode ser alternado no perfil",
      fn: async ({ given, when, then }) => {
        await given("que há um usuário logado como empresa", () => {
          storage.setCurrentUser({ id: "u1", name: "Ana Silva", email: "ana@empresa.com.br", role: "company" });
        });

        await when("o usuário altera o papel para prestador", () => {
          const user = storage.getCurrentUser();
          user.role = "provider";
          storage.setCurrentUser(user);
        });

        await then("o perfil deve refletir o papel de prestador", () => {
          assertEqual(storage.getCurrentUser().role, "provider");
        });
      },
    },
  ],
};
