#!/bin/bash
# entrega.sh <original.mp4> <rua.wav> <rua-suave.wav> <pasta>: as quatro copias para o jogo
set -e; O=$1;S=$2;Q=$3;F=$4;mkdir -p $F
ffmpeg -v error -y -i $O -vf scale=720:-2:flags=lanczos -frames:v 1 -c:v libwebp -quality 72 $F/rua.webp
v(){ # largura altura kbit som saida kbit-som
 for p in 1 2; do [ $p = 1 ] && X="-an -f null /dev/null" || X="-map 0:v -map 1:a -c:a aac -b:a $6k -ar 48000 -movflags +faststart $F/$5"
 nice ffmpeg -v error -y -i $O -i $4 -t 50 -vf "hqdn3d=1:1:2:2,scale=$1:$2:flags=lanczos,setsar=1" -c:v libx264 -preset slow -b:v $3k -maxrate $(($3*2))k -bufsize $(($3*4))k -pass $p -passlogfile /tmp/rua2p -pix_fmt yuv420p -profile:v high -aq-mode 3 -g 100 $X; done; rm -f /tmp/rua2p*; }
v 720 1280 950 $S rua.mp4 128
v 480 854 310 $S rua-lv.mp4 72
v 540 960 455 $Q rua-sv.mp4 80
ls -la $F
