# MenuLosango

O menu principal. Em repouso, só um losango em `destaque` no pé da tela, com um garfo e uma faca cruzados em X. No toque, ele gira, abre a barra para os lados e vira o botão de novo relato.

**Em repouso.** Um quadrado de 60 px (`size-losango`) girado 45 graus, cantos `radius-2xl`, com o brilho `shadow-brilho` em volta. De ponta a ponta mede 85 px; a área de toque é um círculo de 80 px. Fica centralizado, a 44 px do fundo da tela.

**O ícone é nosso.** Garfo de três dentes e faca de lâmina curva, em `on-destaque`, no mesmo traço do microfone. Cruzados em X quando o menu está fechado; quando abre, cada um vira 45 graus e os dois formam o "mais", com o garfo em pé e a faca deitada.

**Ao abrir (uns 5 s no total).**
1. O losango dá duas voltas no sentido anti-horário e continua losango.
2. O ícone pula: cresce, encolhe e assenta, já como "mais".
3. O losango cresce, a barra abre do centro para os lados e os itens entram um a um.
4. O "Novo relato" fica em foco: o véu `veil` cobre a tela, o halo `shadow-foco` acende em volta dele e sobe o balão de dica ("Novo relato / Toque para contar como foi").
5. Depois de uns 3 s o foco se solta sozinho; o menu continua aberto, em repouso.

**A barra.** Fundo `surface-raised`, cantos `radius-3xl`, sombra `shadow-float`, 54 px de altura, a 24 px das laterais. Quatro itens de 48 px (`size-toque`), só ícone, cada um com `aria-label`: Concierge e Explorar à esquerda, Salvos e Perfil à direita, com o losango no vão do meio. Ícones em `ink`; o item atual em `destaque` sobre `tint-destaque`.

**Ao fechar.** Tocar fora recolhe a barra; depois o losango gira no sentido horário e os talheres voltam ao X.

**Balão de dica.** Fundo `ink`, título em `on-ink` (700) e segunda linha em `on-ink-muted`, na Plus Jakarta Sans. Aparece para dizer o que o botão em foco faz, antes do toque; não é um aviso de erro.

**Movimento.** Só `transform` e opacidade. Com "reduzir movimento" ligado, o menu abre e fecha sem giro.

**Pendente.** A tela de novo relato ainda não existe: hoje o "mais" não leva a lugar nenhum.
