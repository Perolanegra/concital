# Relato

Um post no painel de relatos de um prato, que sobe de baixo para cima (sheet do Ionic) ao tocar no relato com mais estrelas.

**Cada post é um card solto**, não uma linha de lista: fundo `glass`, sem contorno, `radius-xl`, `shadow-card`, com 12 px entre um e outro e nenhuma linha separadora. No toque, sobe 1 px e ganha `shadow-card-hover`.

**Dentro do card:** avatar, autor, bairro e data (quando houver), o texto, e duas ações: estrela com contador (contorno `dende`, preenchida com `dende-fill` quando a pessoa já deu) e responder (seta, botão de ícone, sem contador).

**Respostas não ficam aninhadas.** Uma resposta entra como post novo na lista e mostra, acima do texto, a citação da mensagem respondida: autor em `ink` e trecho em `ink-muted`, sobre `soft` com barra `destaque` à esquerda.

**Ordem:** "Recentes" vai do mais novo ao mais antigo; "Mais estrelas" vai do que tem mais estrelas ao que tem menos. A lista (`.cc-list`) rola por dentro do painel, com a barra fina em `scroll-thumb`; título, média e a chave de ordenação ficam parados.

**Média do prato:** número (ex.: 3,5) e cinco estrelas, com meia estrela quando couber.
