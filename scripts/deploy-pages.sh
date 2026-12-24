#!/usr/bin/env bash
# Deploy the verified static export (out/) to Cloudflare Pages over HTTPS.
# No IPFS service-worker bootstrap => works in iPhone Safari and the
# MetaMask mobile in-app browser (WKWebView disables service workers).
#
# Usage:
#   npx wrangler login          # once, on a machine with a browser
#   ./scripts/deploy-pages.sh   # publishes out/ as <project-name>.pages.dev
set -euo pipefail

cd "$(dirname "$0")/.."
test -f out/index.html || { echo "out/index.html missing — run npm run build:ipfs first" >&2; exit 1; }
grep -q 'ipfs-sw-sw.js' out/index.html && { echo "out/ contains an SW bootstrap — rebuild" >&2; exit 1; }

PROJECT="${PAGES_PROJECT_NAME:-obscura-ui}"
echo "Deploying out/ to Cloudflare Pages project '$PROJECT'..."
npx --yes wrangler@latest pages deploy out --project-name="$PROJECT" --branch=main
echo "Live at https://$PROJECT.pages.dev/"
