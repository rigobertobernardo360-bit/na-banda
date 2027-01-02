// CONDUZIR LEVE, parte "sombras". Guia: .claude/CONDUZIR.md
// quadro() corre antes de cada desenho da cidade; desfaz() repõe tudo como dantes. Interruptor: window.nbLig={sombras:0}
(window.novoLeve ??= {}).sombras = X => {
return { quadro(sc, cm, dt, nova) { }, desfaz() { } };
};
