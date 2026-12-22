#!/usr/bin/env bash
# Build the playable page independently or alongside scripts/site.py.
set -euo pipefail
package=psanim-0.3.0.tgz
mkdir -p .tools/psanim-web build/site/sleigh/engine
if [[ ! -f .tools/$package ]]; then
  curl -fLsS --retry 3 "https://github.com/PSCatLabs/psanim/releases/download/v0.3.0/$package" -o ".tools/$package.part"
  mv ".tools/$package.part" ".tools/$package"
fi
echo "dcb1290321e8d24ebd697cf20a93f0a49353aa7492b36aa9eab2dc20388bdc0c  .tools/$package" | shasum -a 256 -c -
tar -xzf ".tools/$package" -C .tools/psanim-web --strip-components=1
cp -R .tools/psanim-web/{widget.js,widget-worker.js,widget-core.js,drivers.js,psanim.js,psanim.wasm,LICENSE-*,third-party} build/site/sleigh/engine/
cp -R site-src/sleigh/. build/site/sleigh/
mkdir -p build/site/sleigh/source
cp gallery/sleigh/*.ps lib/{exposure,relay}.ps scripts/{sleigh.sh,trailer.mjs} build/site/sleigh/source/
if [[ ! -x .tools/bin/pscat ]]; then scripts/bootstrap.sh; fi
PSCAT_HOME="$PWD/site-src/sleigh" .tools/bin/pscat --headless gallery/sleigh/titles.ps > build/titles.ps
cat gallery/sleigh/head.ps lib/exposure.ps lib/relay.ps gallery/sleigh/art.ps \
  build/titles.ps gallery/sleigh/{finale,scenes}.ps > build/site/sleigh/command.ps
node scripts/trailer.mjs "$@"
