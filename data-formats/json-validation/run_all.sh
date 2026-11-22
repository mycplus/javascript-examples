#!/bin/sh
# Installs the pinned dependencies, runs the tests, then checks that the tests
# catch three deliberate mistakes.
set -u
cd "$(dirname "$0")"
status=0
report() { printf '%-58s %s\n' "$1" "$2"; }

npm ci --no-audit --no-fund >npm.log 2>&1 || { report "npm ci" FAIL; exit 1; }
if node --test >test.log 2>&1; then report "node --test ($(node --version))" PASS; else report "node --test" FAIL; status=1; fi

mutant() { # label, file, sed expression
    cp "$2" "$2.orig"
    sed -i "$3" "$2"
    if cmp -s "$2" "$2.orig"; then report "$1" "NOT APPLIED"; status=1
    elif node --test >/dev/null 2>&1; then report "$1" MISSED; status=1
    else report "$1" CAUGHT; fi
    mv "$2.orig" "$2"
}
mutant "Mutant 1: trailing commas removed before parsing" src/validate-json.js \
    's/JSON.parse(text);/JSON.parse(text.replace(\/,\\s*([}\\]])\/g, "$1"));/'
mutant "Mutant 2: Ajv stops at the first error" src/validate-user.js \
    's/{ allErrors: true, /{ /'
mutant "Mutant 3: Content-Type not checked" src/read-json-response.js \
    's/if (!\/^application/if (false \&\& !\/^application/'
exit $status
