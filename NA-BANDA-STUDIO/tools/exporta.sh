#!/bin/bash
# exporta.sh <render.mp4> <nome>  -> exports/<nome>-9x16.mp4 e <nome>-feed-4x5.mp4
cd "$(dirname "$0")/.."; X="-c:v libx264 -profile:v high -level 4.2 -preset slow -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -g 60 -movflags +faststart -c:a aac -b:a 256k -ar 48000"
ffmpeg -v error -y -i "$1" $X -crf 18 -maxrate 14M -bufsize 20M "exports/$2-9x16.mp4"
# feed 4:5: corta so as margens vazias de cima e de baixo
ffmpeg -v error -y -i "$1" -vf "crop=1080:1350:0:130" $X -crf 18 -maxrate 12M -bufsize 18M "exports/$2-feed-4x5.mp4"
ls -la exports
