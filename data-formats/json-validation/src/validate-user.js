// Validate user records against cases/schema/user.schema.json with Ajv.
// Usage: node src/validate-user.js FILE...
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";

const schemaUrl = new URL("../cases/schema/user.schema.json", import.meta.url);
const schema = JSON.parse(readFileSync(schemaUrl, "utf8"));

// allErrors: report every problem, not only the first one.
const ajv = new Ajv2020({ allErrors: true, allowUnionTypes: true });
export const validateUser = ajv.compile(schema);

// Returns a list of "path: message" strings; empty when the record is valid.
export function userErrors(data) {
  if (validateUser(data)) return [];
  return validateUser.errors.map((e) => {
    const path = e.instancePath || "/";
    const name = e.params.additionalProperty; // set for additionalProperties errors
    return name ? `${path}: ${e.message} ("${name}")` : `${path}: ${e.message}`;
  });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  let invalid = 0;
  for (const file of process.argv.slice(2)) {
    let errors;
    try {
      errors = userErrors(JSON.parse(readFileSync(file, "utf8")));
    } catch {
      errors = ["not valid JSON"];
    }
    console.log(`${file}: ${errors.length === 0 ? "valid" : "invalid"}`);
    for (const e of errors) console.log(`  ${e}`);
    if (errors.length > 0) invalid++;
  }
  process.exitCode = invalid === 0 ? 0 : 1;
}
