# BolaConcierge

A bola é o concierge. Onde ele fala, ouve, pensa ou sugere, ela aparece: grande na tela inicial, menor nas outras telas. Não é enfeite nem foto do prato: é a presença dele.

**Regra de uso.** Toda interação com o concierge mostra a bola de algum jeito. O tamanho muda com o peso do momento; o que não muda é ela estar viva (o fundo se mexe) e ser redonda, sem contorno, com o brilho laranja em volta.

**Tamanhos.**
- **Tela inicial e novo relato, 300 px** (`size-bola-hero`; até 264 em telas baixas). Ela fala em três linhas: "Hoje é dia de" (`bola-abre`), o prato (`bola-prato`) e o lugar (`bola-lugar`). O prato vem antes do lugar. A bola inteira é o toque que abre o prato.
- **Busca, 300 px** (`size-bola-busca`). Na tela de busca ela convida: "Pesquise sobre experiências" (`display`) e "Pratos, lugares, listas e relatos de quem foi". Ao tocar no campo, ela some por completo. Em telas baixas encolhe até 70%.
- **Média, 120 px** (`size-bola-media`). Para quando o concierge ouve ou responde em outras telas. Proposta: ainda não há tela desenhada com ela.
- **Pequena, 44 px** (`size-bola-pequena`). Ao lado de uma fala dele ou enquanto ele pensa. Proposta: ainda não há tela desenhada com ela.

**Na tela inicial, ela troca sozinha** num ciclo de 9 s: primeiro a frase; depois a bola respira (4%, para baixo), a frase some e os dados do prato voam para dentro dela (selo de carro-chefe, prato, lugar e bairro, relato com mais estrelas, bom saber e "Ver o prato"); por fim tudo volta para fora. A frase do "Porque" fica sempre do lado de fora, logo abaixo.

**O fundo é um sol,** igual em todos os tamanhos (as medidas acompanham a largura da bola):

- **superfície:** a textura `assets/bola-sol.jpg` dá a volta em 22,5 s, sem emenda no recomeço;
- **coroa:** o brilho em volta (`bola-halo`) e a luz da borda (`bola-aro`, `bola-caramelo`, `bola-pessego`, `bola-ambar`) pulsam a cada 5 s;
- **estrelas:** sete, em `dende-fill`, piscando em volta. No desenho original são brancas, que somem no nosso fundo claro.

O brilho passa uns 60 px da borda: o que fica perto da bola vem por cima dele, e texto em `dende` ganha fundo `surface-raised`. Adaptado de "Major Sun", de reyrojo2 (uiverse.io/reyrojo2/afraid-horse-8, licença MIT).

**Texto dentro da bola.** Sempre em `on-bola` com `shadow-bola-texto`, centralizado. Só cabe texto nas bolas de 264 a 300 px, na Julius Sans One; a média e a pequena não levam texto.

**Nome comprido.** Acima de 16 letras ("Comida baiana (no geral)"), o prato cai de 38 para 30 px e o lugar de 20 para 17 px, para caber no círculo. O relato dentro da bola vai até três linhas.

**Contraste.** Com `shadow-bola-texto`, o branco fica perto de 6:1 na maior parte, mas cai para uns 4:1 quando uma mancha clara do sol passa por trás (10% a 20% da área). O texto grande passa sempre (3:1); o pequeno, quase sempre.

**Movimento.** Só `transform` e opacidade. Com "reduzir movimento" ligado, o sol fica parado, com a coroa em repouso.
