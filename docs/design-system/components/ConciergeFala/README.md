# ConciergeFala

O padrão das operações do app (contar como foi e as próximas): o concierge conduz, uma pergunta por vez.

**A bola** fica no alto, centralizada, com 236 px (encolhe até 180 px em telas baixas), e a pergunta dentro dela é o título da tela, em `title` e `on-bola`. Só a pergunta: texto pequeno não vai na bola.

**O corpo acompanha o estado** ([ConciergePresenca](../ConciergePresenca/README.md)). A fala só aparece em duas formas: no
sol, em `on-bola`; no anel de fogo, em `ink` sobre o miolo claro, e o anel cresce 28% para ela caber. Nas outras, ela fica só
para o leitor de tela, e o conteúdo embaixo diz o que está acontecendo.

**A ordem de chegada** (classes `cc-motion` do app, 80 ms entre um elemento e outro):

1. a bola desce e cresce até o lugar (`--ball`);
2. o campo sobe logo abaixo dela (`--rise`);
3. o botão só existe quando há resposta: surge crescendo, com um reflexo que o cruza uma vez (`--reveal`). Se a pessoa apaga a resposta, ele some (`--vanish`).

**Entre as perguntas** a bola não sai: só a fala troca (`--speech`), e o campo novo sobe.

**Ao digitar no celular,** a bola encolhe para 56% e o campo sobe (bloco `cc-stage`): o campo e o botão que surge ficam acima do teclado. Por isso, cada pergunta tem um campo só, sempre que der.

**O botão da operação** é o botão de texto com cantos `radius-md`, não em pílula: ele fica alinhado com os campos.

**No novo relato, a operação é uma conversa:**

1. o Conci chega no meio da tela, maior (125%), cumprimenta pelo nome, e só então surge "Começar";
2. ao começar, ele sobe para o lugar e o campo sai de dentro dele (`--emerge`, 560 ms), flutuando, com sombra;
3. ao avançar, o campo volta para dentro dele (`--absorb`) e ele chega mais perto (118%) para reagir, por 1,2 s;
4. a próxima pergunta vem com o campo dela. O que o catálogo já sabe (o bairro do lugar) não é perguntado, nem o que não
   cabe na experiência (prato e valor, só na gastronômica);
5. quando as respostas são poucas, ele as oferece em pílulas de 52 px, uma embaixo da outra, e tocar já responde. Ao
   voltar, a escolhida vem em `destaque`.

**No fim,** a bola confirma com um "feito" acima da fala, e a pessoa volta para onde estava.
