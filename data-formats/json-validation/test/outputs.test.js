// Runs each program over the shared case files and compares its output with
// tests/expected. verdicts.txt and user-verdicts.txt are shared with the C++
// and Python examples: all three validators must agree on every case.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const cases = (dir, filter = () => true) =>
  readdirSync(`${root}cases/${dir}`).filter((f) => f.endsWith(".json") && filter(f)).sort().map((f) => `${dir}/${f}`);

function run(script, files) {
  const r = spawnSync(process.execPath, [`${root}src/${script}`, ...files], { cwd: `${root}cases`, encoding: "utf8" });
  assert.ok(r.status === 0 || r.status === 1, r.stderr);
  return r.stdout;
}
const expected = (name) => readFileSync(`${root}tests/expected/${name}`, "utf8").replace(/\r\n/g, "\n");
const verdicts = (out) =>
  out.split("\n").map((l) => l.match(/^([^ :]+\.json): (valid|invalid)/)).filter(Boolean).map((m) => `${m[1]}: ${m[2]}\n`).join("");

const syntaxFiles = [...cases("valid"), ...cases("invalid")];
const userFiles = cases("schema", (f) => f.startsWith("user-"));

test("syntax verdicts match the shared file", () => {
  assert.equal(verdicts(run("validate-json.js", syntaxFiles)), expected("verdicts.txt"));
});
test("syntax messages", () => {
  assert.equal(run("validate-json.js", syntaxFiles), expected("validate-json.txt"));
});
test("user verdicts match the shared file", () => {
  assert.equal(verdicts(run("validate-user.js", userFiles)), expected("user-verdicts.txt"));
});
test("user messages", () => {
  assert.equal(run("validate-user.js", userFiles), expected("validate-user.txt"));
});
test("edge cases", () => {
  assert.equal(run("edge-cases.js", cases("edge")), expected("edge-cases.txt"));
});
