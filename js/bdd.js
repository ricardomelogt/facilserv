/**
 * bdd.js
 * Runner minimalista de Behavior-Driven Development (Given/When/Then).
 * Cada scenario é uma função que recebe `given`, `when`, `then` e executa
 * passos contra o protótipo (storage + DOM). O runner relata passar/falhar.
 */
export class BDD {
  constructor() {
    this.steps = new Map();
    this.results = [];
  }

  register(name, fn) {
    this.steps.set(name, fn);
  }

  async run(featureName, scenarios) {
    const featureResult = { name: featureName, scenarios: [], passed: 0, failed: 0 };
    for (const scenario of scenarios) {
      const sr = { name: scenario.name, steps: [], passed: 0, failed: 0, error: null };
      try {
        await scenario.fn({
          given: (name, ...args) => this._step(sr, "given", name, ...args),
          when: (name, ...args) => this._step(sr, "when", name, ...args),
          then: (name, ...args) => this._step(sr, "then", name, ...args),
        });
      } catch (err) {
        sr.error = err;
        sr.failed += 1;
      }
      sr.passed = sr.steps.filter((s) => s.status === "passed").length;
      sr.failed = sr.steps.filter((s) => s.status === "failed").length;
      featureResult.scenarios.push(sr);
      if (sr.failed === 0 && sr.error === null) featureResult.passed += 1;
      else featureResult.failed += 1;
    }
    this.results.push(featureResult);
    return featureResult;
  }

  async _step(sr, type, name, ...args) {
    const start = performance.now();
    const step = { type, name, status: "passed", duration: 0, error: null };
    try {
      // Suporta callback inline: given/when/then("descrição", fn)
      let inlineFn = null;
      const last = args[args.length - 1];
      if (typeof last === "function") {
        inlineFn = last;
        args = args.slice(0, -1);
      }
      const fn = inlineFn || this.steps.get(name);
      if (typeof fn !== "function") throw new Error(`Step não registrado: ${name}`);
      await fn(...args);
    } catch (err) {
      step.status = "failed";
      step.error = err.message;
      throw err;
    } finally {
      step.duration = performance.now() - start;
      sr.steps.push(step);
    }
  }

  summary() {
    let total = 0, passed = 0, failed = 0;
    for (const f of this.results) {
      total += f.scenarios.length;
      passed += f.passed;
      failed += f.failed;
    }
    return { total, passed, failed };
  }
}

export const bdd = new BDD();

/**
 * Assert helpers usados pelos scenarios.
 */
export function assert(condition, message) {
  if (!condition) throw new Error(message || "Assertion failed");
}
export function assertEqual(actual, expected, message) {
  if (actual !== expected) throw new Error(`${message || ""} Esperado: ${expected}, obtido: ${actual}`);
}
export function assertIncludes(array, item, message) {
  if (!array || !array.includes(item)) throw new Error(`${message || ""} Item não encontrado: ${item}`);
}
