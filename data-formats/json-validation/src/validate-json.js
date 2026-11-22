// Report whether each file holds one valid JSON text (RFC 8259).
// Usage: node src/validate-json.js FILE...
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { oneLine } from "./one-line.js";

// Returns null for valid JSON, otherwise the parser's message.
export function checkJson(text) {
  try {
    JSON.parse(text);
    return null;
  } catch (error) {
    // JSON.parse throws SyntaxError; the message includes the position.
    return oneLine(error.message);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  let invalid = 0;
  for (const file of process.argv.slice(2)) {
    const error = checkJson(readFileSync(file, "utf8"));
    console.log(error === null ? `${file}: valid` : `${file}: invalid (${error})`);
    if (error !== null) invalid++;
  }
  process.exitCode = invalid === 0 ? 0 : 1;
}
