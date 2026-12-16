# BolaConcierge

A bola é o concierge. Onde ele fala, ouve, pensa ou sugere, ela aparece: grande na tela inicial, menor nas outras telas. Não é enfeite nem foto do prato: é a presença dele.

**Regra de uso.** Toda interação com o concierge mostra a bola de algum jeito. O tamanho muda com o peso do momento; o que não muda é ela estar viva (o fundo se mexe) e ser redonda, sem contorno, com a sombra da cor do dendê.

**Tamanhos.**
- **Tela inicial, 236 px** (`size-bola-hero`, `shadow-bola`). Ela fala em três linhas: "Hoje é dia de" (`bola-abre`), o prato (`bola-prato`) e o lugar (`bola-lugar`). O prato vem antes do lugar. A bola inteira é o toque que abre o prato.
- **Busca, 300 px** (`size-bola-busca`, `shadow-bola`). Na tela de busca ela convida: "Pesquise sobre experiências" (`display`) e "Pratos, lugares, listas e relatos de quem foi". Ao tocar no campo, ela some por completo. Em telas baixas encolhe até 70%.
- **Média, 120 px** (`size-bola-media`, `shadow-bola-sm`). Para quando o concierge ouve ou responde em outras telas. Proposta: ainda não há tela desenhada com ela.
- **Pequena, 44 px** (`size-bola-pequena`, `shadow-bola-sm`). Ao lado de uma fala dele ou enquanto ele pensa. Proposta: ainda não há tela desenhada com ela.

**Na tela inicial, ela troca sozinha** num ciclo de 9 s: primeiro a frase; depois a bola cresce 18% para baixo, a frase some e os dados do prato voam para dentro dela (selo de carro-chefe, prato, lugar e bairro, relato com mais estrelas, bom saber e "Ver o prato"); por fim tudo volta para fora. A frase do "Porque" fica sempre do lado de fora, logo abaixo.

**O fundo é provisório.** Hoje é um degradê de dendê que passa por cobre e açafrão (a cada 10 s), com faixas macias de luz e sombra correndo de lado (5 s) e um reflexo fino que cruza a bola (5 s). Tudo isso mora nos tokens `bola-*` e no componente `BolaFundo` do app (classes `__tom`, `__giro` e `__brilho`): dá para trocar o fundo sem mexer em tamanho, sombra, texto ou comportamento. Qualquer fundo novo precisa continuar vivo e ficar dentro das cores do tema: nada de vermelho ou rosa, nada de mapa ou foto.

**Texto dentro da bola.** Sempre em `on-bola` com `shadow-bola-texto`, centralizado. Só cabe texto nas bolas de 236 e 300 px; a média e a pequena não levam texto.

**Nome comprido.** Acima de 16 letras ("Comida baiana (no geral)"), o prato cai de 38 para 30 px e o lugar de 20 para 17 px, para caber no círculo. O relato dentro da bola vai até três linhas.

**Contraste: pendente.** Sobre as partes claras do degradê atual, o branco fica abaixo de 4,5:1 (perto de 3:1 no meio da bola). O prato, em 38 px, passa pela regra de texto grande; as linhas menores, não. O fundo definitivo precisa de um meio mais escuro, perto de `bola-sombra`, para o texto pequeno passar.

**Movimento.** Só `transform` e opacidade. Com "reduzir movimento" ligado, a bola fica parada no degradê base.
