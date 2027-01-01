#!/bin/bash
# Prepara uma maquina nova (Linux, Python 3.12, Node 22, ffmpeg). Tudo gratuito. ~12 GB.
set -e; D=${ESTUDIO_FERRAMENTAS:-/home/user/tools}; mkdir -p $D/models; cd $D; export HF_HUB_DISABLE_XET=1
python3.12 -m venv tts; tts/bin/pip install -q "torch==2.9.*" "torchaudio==2.9.*" voxcpm faster-whisper librosa soundfile pyloudnorm scipy transformers huggingface_hub
python3.12 -m venv blend; blend/bin/pip install -q bpy || echo "bpy: usar a versao de Python pedida pelo Blender actual"
python3 -m venv rb; rb/bin/pip install -q rembg onnxruntime opencv-python-headless pillow
tts/bin/python - <<'P'
from huggingface_hub import snapshot_download as s
s("openbmb/VoxCPM2",local_dir="models/VoxCPM2");s("deepdml/faster-whisper-large-v3-turbo-ct2",local_dir="models/faster-whisper-large-v3-turbo-ct2")
P
for p in "$(dirname "$0")"/../projects/*/;do (cd "$p" && npm install);done
