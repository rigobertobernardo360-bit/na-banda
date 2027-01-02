// CONDUZIR LEVE, parte "predios". Guia: .claude/CONDUZIR.md
// quadro() corre antes de cada desenho da cidade; desfaz() repõe tudo como dantes. Interruptor: window.nbLig={predios:0}
(window.novoLeve ??= {}).predios = X => {
return { quadro(sc, cm, dt, nova) { }, desfaz() { } };
};
