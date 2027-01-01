#!/bin/bash
# Monta a bancada em /tmp/blen: Blender como biblioteca de Python, letras, arte e guiões. Uso: preparar.sh
set -e; K=$(cd "$(dirname "$0")/.." && pwd); mkdir -p /tmp/blen/{n,q,q0,tx,f}; cd /tmp/blen
[ -x v/bin/python ] || { python3.11 -m venv v; v/bin/pip -q install bpy==5.0.1 pillow numpy; }
cp "$K"/scripts/* "$K"/trailer/* .; python3 - "$K" <<'P'
import sys
from PIL import Image
Image.open(sys.argv[1]+'/arte/poster-cem.webp').save('/tmp/blen/poster.png');Image.open(sys.argv[1]+'/arte/nota.webp').save('/tmp/blen/nota.png')
P
echo "Falta: letras (npm pack @fontsource/cinzel @fontsource/rubik @expo-google-fonts/caveat) em f/ como cinzel700.ttf, cinzel900.ttf, rubik600.ttf, script.ttf; despejo dos planos com dfilme.mjs para n/; python3 pele.py; e as notas antigas q0..q3.png"
