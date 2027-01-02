// CONDUZIR LEVE, parte "letreiros". Guia: .claude/CONDUZIR.md
// quadro() corre antes de cada desenho da cidade; desfaz() repõe tudo como dantes. Interruptor: window.nbLig={letreiros:0}
(window.novoLeve ??= {}).letreiros = X => {
return { quadro(sc, cm, dt, nova) { }, desfaz() { } };
};
