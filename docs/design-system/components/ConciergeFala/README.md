# ConciergeFala

O padrão das operações do app (contar como foi e as próximas): o concierge conduz, uma pergunta por vez.

**O lugar do Conci é o meio.** Centralizado, com 264 a 300 px conforme a altura da tela, do começo ao fim. O que muda é o
corpo dele, com o estado, e o que flutua em volta. Dentro da bola, a fala vem em
`bola-abre` ou `bola-fala` (Julius Sans One) e `on-bola`; nos cards, em `conci` (Quicksand), que nessas telas vale para tudo, dos
botões aos campos.

**O corpo acompanha o estado** ([ConciergePresenca](../ConciergePresenca/README.md)). A fala só aparece em duas formas: no
sol, em `on-bola`; no anel de fogo, em `ink` sobre o miolo creme, e o anel cresce para ela caber. Nas outras, ela fica só
para o leitor de tela, e o card diz o que está acontecendo. Com a fala em cima dele, ele não se mexe; nas outras formas,
move-se em volta da bola ([ConciergeMovimento](../ConciergeMovimento/README.md)).

**Atrás de algumas perguntas, ele passeia** (`movimento`, até onde diz `alcance`), e volta ao meio para falar. No novo
relato: cometa em "onde foi", saltitar no tipo de experiência, espiral no prato, deriva enquanto a pessoa conta e estrela
cadente na nota. No bairro e no valor, fica parado. A escolha é uma tabela só: `STEP_MOTIONS`, em `report-form.seed.ts`.

**Tudo o que ele diz é digitado** letra a letra, 32 ms cada (`TextoDigitado`). O texto inteiro já ocupa o lugar dele,
transparente: nada se move, e o leitor de tela o lê de uma vez. Com "reduzir movimento", aparece pronto.

**A abertura,** no novo relato:

1. ele digita a saudação, grande, no meio: "E aí, qual o relato de hoje?";
2. ela encolhe para o canto de cima, à esquerda, dentro do sol;
3. embaixo dela, frases leves sobre contar a experiência se revezam: digitada, 2,6 s para ler, some. Até umas 90 letras;
4. embaixo dele, fora do brilho, vem o convite (`Convite`), "Deixa eu contar": primeiro só três pontos de quem está
   escrevendo, sem fundo nem borda; o texto é digitado no lugar deles; a borda se desenha do meio para as pontas em 420 ms,
   o reflexo o cruza uma vez, e ele fica respirando, com uma onda suave. O fundo é sempre transparente.

**As perguntas** são cards que flutuam por cima, como um modal:

1. um véu `ink` a 36% cobre a tela, sem desfocar: o Conci continua visível atrás;
2. o card sai de dentro dele (`--emerge`, 560 ms), com a pergunta digitada no topo. O que se digita fica em cima, livre do
   teclado; o que só se toca fica embaixo, perto do polegar;
3. ao responder, o card volta para dentro dele (`--absorb`), o véu se apaga e ele reage por 1,6 s;
4. vem a próxima. O que o catálogo já sabe (o bairro do lugar) não é perguntado, nem o que não cabe na experiência (prato e
   valor, só na gastronômica);
5. quando as respostas são poucas, ele as oferece em botões de 48 px, e tocar já responde. Ao voltar, a escolhida vem em
   `destaque`.

**Fechar:** tocar fora do card, na seta do topo ou em Esc só fecha a pergunta, sem sair da tela. O Conci volta à abertura, e
o convite reabre na mesma pergunta, com tudo o que foi respondido. Com o card aberto, a seta fica acima do véu e dá um passo
para a esquerda, uma vez, para ser vista. Para corrigir uma resposta, "Anterior", dentro do card.

**O botão** é cheio em `destaque`, com cantos `radius-lg`, da largura do texto (`app-botao solid`). Só existe quando há resposta: surge
crescendo, com um reflexo que o cruza uma vez (`--reveal`). Se a pessoa apaga a resposta, ele some (`--vanish`).

**No fim,** ele confirma com um "feito" acima da fala, e a pessoa volta para onde estava.
