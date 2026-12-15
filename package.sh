#!/bin/sh
# Optional packaging only. The extension itself runs directly from source.
set -eu
cd "$(dirname "$0")"
mkdir -p dist
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp"/icons
cp manifest.json background.js parser.js ui.js content.js content.css popup.html popup.js "$tmp/"
cp icons/16.png icons/32.png icons/48.png icons/128.png "$tmp/icons/"
pack() {
  (cd "$tmp" && zip -q -X "$1.zip" manifest.json background.js parser.js ui.js content.js content.css popup.html popup.js icons/*.png)
  mv "$tmp/$1.zip" "dist/$1.zip"
}
pack TimeJump
cp manifest.firefox.json "$tmp/manifest.json"
pack TimeJump-Firefox
zip -q -X "$tmp/TimeJump-source.zip" manifest*.json background.js parser.js ui.js content.js content.css popup.html popup.js icons/*.png icons/mark.svg README.md PRIVACY.md package.sh tests/*.test.js
mv "$tmp/TimeJump-source.zip" dist/
