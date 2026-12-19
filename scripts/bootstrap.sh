#!/usr/bin/env bash
set -euo pipefail
case "$(uname -sm)" in
  "Darwin arm64") target=aarch64-apple-darwin ;;
  "Linux x86_64") target=x86_64-unknown-linux ;;
  *) echo "Install PSCat 0.8.0 and psanim 0.3.0 in .tools/bin manually" >&2; exit 1 ;;
esac
mkdir -p .tools/bin
cd .tools
while read -r digest archive; do
  [[ $archive == *"$target"* ]] || continue
  name=${archive%%-*}
  version=${archive#*-}
  version=${version%%-*}
  if [[ ! -f $archive ]]; then
    curl -fLsS --retry 3 "https://github.com/PSCatLabs/$name/releases/download/v$version/$archive" -o "$archive.part"
    mv "$archive.part" "$archive"
  fi
  echo "$digest  $archive" | shasum -a 256 -c -
  tar -xzf "$archive" "${archive%.tar.gz}/$name"
  ln -sfn "../${archive%.tar.gz}/$name" "bin/$name"
  test "$(bin/$name --version)" = "$name $version"
  "bin/$name" --version
done < ../scripts/engines.sha256
