// Show what JSON.parse does with inputs that JSON parsers handle differently.
// Usage: node src/edge-cases.js FILE...
import { readFileSync } from "node:fs";
import { oneLine } from "./one-line.js";

for (const file of process.argv.slice(2)) {
  const text = readFileSync(file, "utf8");
  try {
    const value = JSON.parse(text);
    // Very deep values are not printed.
    console.log(`${file}: accepted${text.length > 1000 ? "" : `, value ${JSON.stringify(value)}`}`);
  } catch (error) {
    console.log(`${file}: rejected (${oneLine(error.message)})`);
  }
}
