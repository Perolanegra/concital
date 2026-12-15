# NavFlutuante

Menu principal solto da borda, a 24 px das laterais e 20 px do fundo: Concierge, Explorar, Salvos e Perfil. Só ícones de contorno em `destaque`, sem texto; cada link tem `aria-label`.

**Pílula translúcida.** Fundo `glass-nav` com 14 px de desfoque por trás, sem borda e sem degradê, cantos `radius-pill`. Parece parte da tela: o fundo passa através dele.

**Item ativo:** círculo `tint-destaque` atrás do ícone, como o microfone. Sem contorno e sem bloco cheio.

**Respiração:** a sombra vai de `shadow-float` a `shadow-float-peak` e volta, em 4,5 s, com um brilho leve de dendê no pico. Mostra que o menu está vivo e tocável sem pulsar. Com "reduzir movimento" ligado, fica parada em `shadow-float`.
