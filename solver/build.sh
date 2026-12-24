#!/bin/bash
# clang with the wasm32 target; no other tools
cd "$(dirname "$0")" && clang --target=wasm32 -O3 -msimd128 -mbulk-memory -ffast-math -nostdlib -Wl,--no-entry -Wl,--export-memory -Wl,--initial-memory=8388608 -Wl,-z,stack-size=65536 -o ../public/js/solver.wasm solver.c && ls -la ../public/js/solver.wasm
