#!/usr/bin/env bash
# Rebuilds vendor/javascript/three.min.js with only the parts of Three.js that entry.js names.
set -e
here="$(cd "$(dirname "$0")" && pwd)"
work="$(mktemp -d)"
cp "$here/entry.js" "$work/"
(cd "$work" && npm install --silent --no-save three@0.188.0 esbuild@0.25 &&
  npx esbuild entry.js --bundle --format=esm --minify --legal-comments=inline \
    --outfile="$here/../../vendor/javascript/three.min.js")
rm -rf "$work"
