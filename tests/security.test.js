const test = require("node:test");
const assert = require("node:assert/strict");
const { authorized, setCors } = require("../lib/server-security");

test("authorized rejects missing and incorrect access tokens", () => {
  process.env.SHARBIS_ACCESS_TOKEN = "test-secret-token";
  assert.equal(authorized({ headers: {} }), false);
  assert.equal(authorized({ headers: { authorization: "Bearer wrong" } }), false);
});

test("authorized accepts the configured token", () => {
  process.env.SHARBIS_ACCESS_TOKEN = "test-secret-token";
  assert.equal(authorized({ headers: { authorization: "Bearer test-secret-token" } }), true);
});

test("CORS accepts only the configured public origin", () => {
  process.env.SHARBIS_ALLOWED_ORIGIN = "https://eliasmartinezcultural-glitch.github.io";
  const headers = {};
  const res = { setHeader: (key, value) => { headers[key] = value; } };
  assert.equal(setCors({ headers: { origin: "https://eliasmartinezcultural-glitch.github.io" } }, res), true);
  assert.equal(headers["Access-Control-Allow-Origin"], "https://eliasmartinezcultural-glitch.github.io");
  assert.equal(setCors({ headers: { origin: "https://evil.example" } }, res), false);
});

test("rate limit blocks requests after the configured threshold", () => {
  const headers = {};
  const res = { setHeader: (key, value) => { headers[key] = value; } };
  const req = { headers: { "x-forwarded-for": "198.51.100.77" } };
  const { allowRequest } = require("../lib/server-security");
  assert.equal(allowRequest(req, res, "unit-test-limit", 2, 60000), true);
  assert.equal(allowRequest(req, res, "unit-test-limit", 2, 60000), true);
  assert.equal(allowRequest(req, res, "unit-test-limit", 2, 60000), false);
  assert.equal(headers["Retry-After"], "60");
});
