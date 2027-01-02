# corre.sh <ini> <fim> <saida.mp4> : 4 processos, um troco cada, colados no fim sem recodificar
cd "$(dirname "$0")"; P=${PY:-python3}; export LW=1080 OPENBLAS_NUM_THREADS=1
A=$1;B=$2;N=${4:-4};rm -f t_*.mp4; : > l.txt; ps=()
for i in $(seq 0 $((N-1))); do a=$((A+(B-A)*i/N)); b=$((A+(B-A)*(i+1)/N)); echo "file t_$i.mp4" >> l.txt; nice $P filme.py $a $b t_$i.mp4 & ps+=($!); done
for p in ${ps[@]}; do wait $p || { echo FALHOU; exit 1; }; done
ffmpeg -v error -y -f concat -i l.txt -c copy -movflags +faststart $3 && rm -f t_*.mp4 l.txt && echo FEITO
