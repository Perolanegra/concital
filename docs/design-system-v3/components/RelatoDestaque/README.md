# RelatoDestaque

O relato com mais estrelas na tela de detalhe do prato. É um ponto flutuante clicável: tocar nele abre o painel de relatos (sheet).

**Visual:** além da bola do concierge, é o único componente com degradê. Começa com um toque de dendê no canto de cima à esquerda e se apaga no `surface-raised`, com um fio de dendê translúcido por dentro da borda (sem contorno sólido), `radius-xl` e `shadow-card`.

**Conteúdo:** rótulo "Relato com mais estrelas" em `destaque`, média do prato (número e cinco estrelas, com meia), a frase do relato em 20 px 600, o autor, e no pé a linha "Ver todos os relatos" com seta, separada por um fio de dendê.

**Toque:** sobe 2 px e ganha `shadow-card-hover` com o fio da borda mais forte, em 200 ms.
