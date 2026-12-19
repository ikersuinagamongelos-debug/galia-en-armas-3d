#!/usr/bin/env bash
# Deja Blender por Python en .venv. Necesita Python 3.13; si no está, lo trae uv.
set -e
cd "$(dirname "$0")/../.."
[ -x .venv/bin/python ] && .venv/bin/python -c 'import bpy' 2>/dev/null && echo "Blender ya está listo" && exit 0
if command -v uv >/dev/null; then uv venv -q --python 3.13 .venv && uv pip install -q --python .venv/bin/python bpy==5.3.1 numpy
else python3.13 -m venv .venv && .venv/bin/pip install -q bpy==5.3.1 numpy; fi
.venv/bin/python -c 'import bpy; print("Blender", bpy.app.version_string)'
