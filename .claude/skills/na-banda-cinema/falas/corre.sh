# corre.sh <filme> <cena-plano,...|cena> ... : prepara e filma
F=$1; shift; cd /tmp/blen
for L in "$@"; do
 PC=80 SAM=20 SB=96 TH=4 v/bin/python /tmp/lab/plano.py $F $L 2>&1 | grep --line-buffered "CAMARA\|PRONTO\|ERRO\|Error:\|line " | grep -v "Not freed"
 for p in $(echo $L | tr , ' '); do [ -f /tmp/lab/o/$F/$p/info.json ] && (cd /tmp/lab; python3 clipe.py $F $p && rm -f o/$F/$p/p*) ; done
done; echo FIM
