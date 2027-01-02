// CONDUZIR LEVE, parte "volante". Guia: .claude/CONDUZIR.md
// quadro() corre antes de cada desenho da cidade; desfaz() repõe tudo como dantes. Interruptor: window.nbLig={volante:0}
(window.novoLeve ??= {}).volante = X => {
return { quadro(sc, cm, dt, nova) { }, desfaz() { } };
};
