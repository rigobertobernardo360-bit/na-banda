// CONDUZIR LEVE, parte "ruas". Guia: .claude/CONDUZIR.md
// quadro() corre antes de cada desenho da cidade; desfaz() repõe tudo como dantes. Interruptor: window.nbLig={ruas:0}
(window.novoLeve ??= {}).ruas = X => {
return { quadro(sc, cm, dt, nova) { }, desfaz() { } };
};
