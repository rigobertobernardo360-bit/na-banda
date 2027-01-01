#!/bin/bash
# Instala o motor e os modelos numa máquina nova. Sem contas, sem pagamentos.
set -euo pipefail
R=${NB_VOZ:-/tmp/voz}; mkdir -p "$R/m"; cd "$R"
[ -x v1/bin/python ] || uv venv -p 3.12 v1
uv pip install -p "$R/v1/bin/python" voxcpm soundfile faster-whisper librosa "torch==2.8.*" "torchaudio==2.8.*" "torchcodec<0.8"
baixa() { # repositório pasta
  curl -sf "https://huggingface.co/api/models/$1/tree/main?recursive=true" |
    python3 -c "import json,sys;[print(x['path']) for x in json.load(sys.stdin) if x['type']=='file' and not x['path'].startswith('assets')]" |
    while read -r f; do mkdir -p "$(dirname "$2/$f")"
      [ -f "$2/$f.ok" ] || { curl -sfL --retry 4 -C - -o "$2/$f" "https://huggingface.co/$1/resolve/main/$f" && touch "$2/$f.ok"; }; done; }
baixa openbmb/VoxCPM2 m/vox & a=$!
baixa Systran/faster-whisper-large-v3 m/whisper & b=$!
wait $a; wait $b
echo pronto
