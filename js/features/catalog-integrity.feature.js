/**
 * catalog-integrity.feature.js
 * Regra de negócio: nenhum serviço do catálogo pode existir sem prestador vinculado.
 */
import { storage } from "../storage.js";
import { assert, assertEqual } from "../bdd.js";

export const catalogIntegrityFeature = {
  name: "Integridade do catálogo (serviço exige prestador)",
  scenarios: [
    {
      name: "Todo serviço do catálogo possui prestador vinculado",
      fn: async ({ given, when, then }) => {
        await given("que o catálogo e os prestadores estão carregados", () => {
          assert(storage.getCatalog().length > 0, "Catálogo vazio");
          assert(storage.getProviders().length > 0, "Prestadores vazios");
        });

        let integrity;
        await when("o sistema valida a integridade referencial", () => {
          integrity = storage.catalogIntegrity();
        });

        await then("nenhum serviço órfão deve existir", () => {
          assertEqual(integrity.orphans.length, 0, `Órfãos: ${integrity.orphans.join(", ")}`);
          assertEqual(integrity.valid, integrity.total);
        });
      },
    },
    {
      name: "Serviço sem prestador é recusado",
      fn: async ({ given, when, then }) => {
        await given("que tentamos adicionar um serviço sem prestador", () => {});

        let blocked = false;
        await when("o serviço é submetido sem providerId válido", () => {
          try {
            storage.addCatalogItem({ id: "cat_invalid", title: "Serviço órfão", providerId: "p_inexistente", price: 100 });
          } catch (e) {
            blocked = true;
          }
        });

        await then("a inclusão deve ser bloqueada", () => {
          assert(blocked, "Serviço sem prestador deveria ser bloqueado");
        });
      },
    },
  ],
};
