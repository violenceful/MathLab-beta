"use strict";
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const home = read("index.html");
const moduleHtml = read("trainers/limits/index.html");
const readme = read("README.md");
const sources = read("docs/TRAINER_SOURCES.md");
const audit = read("docs/LIMITS_FINAL_AUDIT.md");
const changelog = read("docs/CHANGELOG.md");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

assert((home.match(/class="ml-status ml-status-ready">Доступен<\/span>/g) || []).length === 3,
  "catalog must show exactly three available trainers");
assert(home.includes('href="trainers/limits/index.html"') && !home.includes("6 учебных режимов") && !home.includes("ml-card-modes"),
  "Limits must be listed as an available course without a mode count on its card");
assert(!home.includes("Теория пределов. Сейчас доступен первый этап"),
  "stale Limits development card remains in the planned section");
assert((moduleHtml.match(/role="tab"/g) || []).length === 6,
  "Limits trainer must expose six mode tabs");
assert(moduleHtml.includes("MathLab · Теория пределов · версия 1.1.2"),
  "Limits page release footer was not updated");
assert(readme.includes("MathLab v1.1.2") && readme.includes("324 вопроса") && readme.includes("47 задач"),
  "README release composition is stale");
assert(sources.includes("Матанализ Пределы.pdf") && sources.includes("Демидович Пределы.pdf"),
  "source map must identify theory and practical exercise sources");
assert(audit.includes("23/23") && audit.includes("не обновлялся"),
  "integration audit must state test result and non-publication status");
assert(changelog.includes("v1.1.0 — интеграция тренажёра") && changelog.includes("v1.1.1 — унификация авторской информации") && changelog.includes("v1.1.2 — визуальная полировка"),
  "Changelog must retain the Limits integration milestone and current patch");
console.log("PASS: MathLab v1.1.2 catalogue, six-mode Limits integration, README, sources, progress and audit.");
