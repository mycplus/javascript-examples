import { test } from "node:test";
import assert from "node:assert/strict";
import { readJsonResponse } from "../src/read-json-response.js";
import { validateUser } from "../src/validate-user.js";
import { readFileSync } from "node:fs";

const user = readFileSync(new URL("../cases/valid/user.json", import.meta.url), "utf8");
const json = { "content-type": "application/json; charset=utf-8" };

test("a valid response returns the parsed data", async () => {
  const data = await readJsonResponse(new Response(user, { headers: json }), validateUser);
  assert.equal(data.name, "Ada Lovelace");
});
test("application/problem+json counts as JSON", async () => {
  const data = await readJsonResponse(new Response('{"title":"x"}', { headers: { "content-type": "application/problem+json" } }));
  assert.equal(data.title, "x");
});
test("an HTTP error is reported before parsing", async () => {
  await assert.rejects(readJsonResponse(new Response("Server Error", { status: 500 })), { message: "HTTP 500" });
});
test("an HTML page is not parsed as JSON", async () => {
  const page = new Response("<!doctype html><title>Login</title>", { headers: { "content-type": "text/html" } });
  await assert.rejects(readJsonResponse(page), { message: 'expected JSON, got "text/html"' });
});
test("a truncated body is reported as invalid JSON", async () => {
  const cut = new Response(user.slice(0, 40), { headers: json });
  await assert.rejects(readJsonResponse(cut), /^Error: invalid JSON: /);
});
test("valid JSON with the wrong shape is rejected", async () => {
  const body = user.replace('"score": 98.6', '"score": "98.6"');
  await assert.rejects(readJsonResponse(new Response(body, { headers: json }), validateUser), {
    message: "unexpected shape: /score must be number",
  });
});
test("an HTML page labelled as JSON fails to parse", async () => {
  const page = new Response("<!doctype html><title>Sign in</title>", { headers: json });
  await assert.rejects(readJsonResponse(page), {
    message: `invalid JSON: Unexpected token '<', "<!doctype "... is not valid JSON`,
  });
});
