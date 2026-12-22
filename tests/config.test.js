const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const readJson = (file) => JSON.parse(fs.readFileSync(path.join(__dirname, "..", file), "utf8"));

test("permission policy defines all five risk levels in order", () => {
  const policy = readJson("config/permissions.json");
  assert.deepEqual(policy.riskLevels.map((item) => item.id), ["R0", "R1", "R2", "R3", "R4"]);
  assert.equal(policy.defaultMode, "read-only");
  assert.ok(policy.prohibited.length >= 5);
});

test("high-impact capabilities are not marked active", () => {
  const registry = readJson("config/capabilities.json");
  const capabilities = registry.groups.flatMap((group) => group.capabilities);
  for (const id of ["launch-apps", "local-files", "system-control", "background-wake"]) {
    const item = capabilities.find((capability) => capability.id === id);
    assert.ok(item, `Missing capability: ${id}`);
    assert.equal(item.status, "blocked-until-local-agent");
  }
});

test("remote integrations remain pending until a real deployment", () => {
  const registry = readJson("config/capabilities.json");
  const capabilities = registry.groups.flatMap((group) => group.capabilities);
  for (const id of ["elevenlabs-tts", "ai-conversation", "weather"]) {
    const item = capabilities.find((capability) => capability.id === id);
    assert.ok(item);
    assert.equal(item.status, "backend-ready-pending-deploy");
  }
});

test("no persistent memory or hidden monitoring is enabled", () => {
  const policy = readJson("config/permissions.json");
  assert.equal(policy.permissions.persistentMemory.status, "disabled");
  assert.ok(policy.nonexistent === undefined);
  assert.ok(policy.prohibited.some((rule) => rule.includes("micrófono")));
});
