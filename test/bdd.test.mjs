/**
 * bdd.test.mjs
 * QA automatizado: executa TODOS os scenarios BDD em Node, contra o storage
 * (localStorage mockado), e falha o processo se algum scenario não passar.
 *
 * Uso: node test/bdd.test.mjs
 */
import { BDD } from "../js/bdd.js";

// Mock de localStorage (o storage.js usa localStorage global)
class LocalStorageMock {
  constructor() { this.store = new Map(); }
  getItem(k) { return this.store.has(k) ? this.store.get(k) : null; }
  setItem(k, v) { this.store.set(k, String(v)); }
  removeItem(k) { this.store.delete(k); }
  clear() { this.store.clear(); }
}
globalThis.localStorage = new LocalStorageMock();

// Imports dinâmicos (após o mock existir)
const { storage } = await import("../js/storage.js");
const { registerSteps } = await import("../js/bdd-steps.js");
const { userAuthFeature } = await import("../js/features/user-auth.feature.js");
const { orderCreateFeature } = await import("../js/features/order-create.feature.js");
const { orderExecutionFeature } = await import("../js/features/order-execution.feature.js");
const { paymentFiscalFeature } = await import("../js/features/payment-fiscal.feature.js");
const { providerOnboardingFeature } = await import("../js/features/provider-onboarding.feature.js");
const { providerProposalFeature } = await import("../js/features/provider-proposal.feature.js");
const { providerExecutionFeature } = await import("../js/features/provider-execution.feature.js");
const { catalogIntegrityFeature } = await import("../js/features/catalog-integrity.feature.js");

const bdd = new BDD();
registerSteps(bdd, storage);

const features = [
  userAuthFeature,
  orderCreateFeature,
  orderExecutionFeature,
  paymentFiscalFeature,
  providerOnboardingFeature,
  providerProposalFeature,
  providerExecutionFeature,
  catalogIntegrityFeature,
];

let failures = 0;
for (const feature of features) {
  // isola cada feature: limpa storage e re-seed
  localStorage.clear();
  storage._seed();
  const result = await bdd.run(feature.name, feature.scenarios);
  const mark = result.failed === 0 ? "PASS" : "FAIL";
  if (result.failed > 0) failures += result.failed;
  console.log(`[${mark}] ${feature.name}: ${result.passed}/${result.scenarios.length} scenarios`);
  for (const s of result.scenarios) {
    if (s.failed > 0 || s.error) {
      console.log(`   x ${s.name}${s.error ? " -> " + s.error.message : ""}`);
    }
  }
}

const summary = bdd.summary();
console.log(`\nTotal: ${summary.passed}/${summary.total} scenarios passando, ${summary.failed} falhando.`);

if (summary.failed > 0 || failures > 0) {
  console.error("\nBDD FALHOU");
  process.exit(1);
} else {
  console.log("\nBDD OK - todos os scenarios passaram.");
}