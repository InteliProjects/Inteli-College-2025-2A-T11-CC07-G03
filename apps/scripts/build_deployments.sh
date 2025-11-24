#!/usr/bin/env bash
set -euo pipefail

# Build ZIPs for all Lambdas and the Python layer into apps/infra/deployments
# Requirements: bash, zip, python3 + pip

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEPLOY_DIR="$ROOT_DIR/apps/infra/deployments"
LAMBDAS_DIR="$ROOT_DIR/apps/lambdas"

pg() { printf "[build] %s\n" "$*"; }

require_cmd() {
  command -v "$1" >/dev/null 2>&1 || { echo "Missing dependency: $1" >&2; exit 1; }
}

require_cmd zip
require_cmd python3

mkdir -p "$DEPLOY_DIR"

build_lambda_zip() {
  local lambda_path="$1"
  local name
  name="$(basename "$lambda_path")"
  local entry="$lambda_path/lambda_function.py"
  if [[ ! -f "$entry" ]]; then
    pg "skip: $name (no lambda_function.py)"
    return 0
  fi
  local out="$DEPLOY_DIR/${name}.zip"
  pg "lambda: $name -> ${out}"
  # Package only the handler; dependencies should be provided by layers/runtime
  (cd "$lambda_path" && zip -q -r "$out" "$(basename "$entry")")
}

build_python_pg8000_layer() {
  local build_dir layer_root
  build_dir="$(mktemp -d)"
  layer_root="$build_dir/layer"
  mkdir -p "$layer_root/python"

  # Allow overriding PG8000 version via env var
  local ver="${PG8000_VERSION:-}"
  if [[ -n "$ver" ]]; then
    pg "layer: installing pg8000==$ver"
    python3 -m pip install "pg8000==${ver}" --no-compile --upgrade --target "$layer_root/python" >/dev/null
  else
    pg "layer: installing pg8000 (latest)"
    python3 -m pip install pg8000 --no-compile --upgrade --target "$layer_root/python" >/dev/null
  fi

  local out="$DEPLOY_DIR/python-pg8000-layer.zip"
  pg "layer: python-pg8000 -> ${out}"
  (cd "$layer_root" && zip -q -r "$out" python)
  rm -rf "$build_dir"
}

main() {
  pg "Packaging Lambdas from $LAMBDAS_DIR"
  if [[ -d "$LAMBDAS_DIR" ]]; then
    # Iterate subdirs (one lambda per folder)
    for d in "$LAMBDAS_DIR"/*; do
      [[ -d "$d" ]] || continue
      build_lambda_zip "$d"
    done
  fi

  pg "Packaging Python layer (pg8000)"
  build_python_pg8000_layer

  pg "Artifacts in: $DEPLOY_DIR"
  ls -lh "$DEPLOY_DIR" || true
}

main "$@"
