# segue.sh <filme> <log>: espera o que esta a filmar, e filma o que faltar ate nao haver mais pronto
cd /tmp/lab; while pgrep -f "corre.sh $1" >/dev/null; do sleep 10; done
for v in 1 2 3; do /tmp/voz/v1/bin/python boca.py $1.json; G=$(python3 agrupa.py $1); [ -z "$G" ] && break; bash corre.sh $1 $G; done; echo ACABOUSEGUE
