# JSON Validation in JavaScript

[![JSON Validation](https://github.com/mycplus/javascript-examples/actions/workflows/json-validation.yml/badge.svg)](https://github.com/mycplus/javascript-examples/actions/workflows/json-validation.yml)

Companion code for [Valid JSON: Rules, Common Errors and How to Validate It](https://www.mycplus.com/programming/how-to-validate-json/) on MYCPLUS.

| File | What it does |
| --- | --- |
| `src/validate-json.js` | Reports whether each file is valid JSON, with the `JSON.parse` error message |
| `src/validate-user.js` | Validates user records against `cases/schema/user.schema.json` with Ajv (JSON Schema 2020-12) |
| `src/read-json-response.js` | Checks a `fetch()` response: status, Content-Type, syntax and shape |
| `src/edge-cases.js` | Shows what `JSON.parse` does with duplicate keys, big integers, a BOM, a lone surrogate, NaN and deep nesting |
| `cases/` | The test files, shared with the C++ and Python examples |
| `run_all.sh` | Installs the pinned Ajv, runs the tests and three deliberate mistakes the tests must catch |

```sh
npm ci
npm test
```

Node.js 20 or later. The expected messages were recorded with Node.js 22.
