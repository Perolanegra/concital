# Concital — design system

O Concital é um concierge digital de Salvador: indica o prato certo no lugar certo, com base em relatos de quem foi. A marca é **elegante, mas próxima**. Fica num meio-termo entre o concierge de hotel e o boteco: cuidadosa na forma e simples no jeito de falar. Tudo nela precisa parecer fluido e intuitivo.

Esta versão reflete o protótipo das telas de concierge, detalhe do prato e relatos. Ainda não há logo, ícones próprios nem fontes licenciadas: veja "O que falta" no fim.

## Voz e conteúdo

- **Fale como um anfitrião que conhece a cidade.** Frases curtas, na segunda pessoa, sem gíria forçada. Ex.: "Pra hoje, comecei por aqui."
- **O prato vem antes do lugar.** O card abre pelo prato ("Lambreta") e só depois diz onde ("Piauí").
- **Detalhe concreto no lugar de adjetivo.** "Caldo limpinho, lambretas grandes" vale mais que "excelente". Preço e porção sempre que houver.
- **O que pode estragar a ida aparece antes de sair de casa.** "Só Pix e dinheiro" fica no card.
- **O concierge explica cada escolha** numa frase que começa pelo motivo: "**Porque** cabe no orçamento."
- **A voz da comunidade é o relato com mais estrelas.** É ele que aparece no card e alimenta o concierge, sempre com o autor.
- **Sem exagero:** nada de "imperdível", pontos de exclamação em série ou emoji.

## Fundamentos visuais

- **Cor.** Azul e branco. O fundo é um branco levemente azulado (`surface`), cards e painéis são `surface-raised`, o texto é `ink`. A única cor de destaque é o azul-mar (`mar`): item ativo do menu, selo de carro-chefe, estrelas, links, foco e ícones de ação. O azul-claro (`mar-soft`, com borda `mar-line`) é o fundo do menu flutuante, dos espaços de foto e do hover dos botões de ícone. O âmbar (`aviso` com contorno `aviso-line`, sem fundo) é só para o bom saber.
- **Sem botões dentro dos cards.** O card inteiro é o toque. Botões cheios em `mar` são raros; ações secundárias são botões de ícone sem fundo.
- **Tipografia.** Uma família só, a Plus Jakarta Sans: moderna e elegante, com cara de app premium. `display` e `title` em 700 com o espaçamento entre letras levemente fechado; o `subtitle` logo abaixo do título da tela inicial em 500 e `ink-muted`; o resto em 400 a 600. Exceção: os rótulos de seção em caixa alta (Endereço, Fotos da galera, Combina com) ficam em Inter 600, 13 px, `ink-muted`. O nome do prato é sempre na fonte de títulos; lugar em `heading`; bairro, data e metadados em `caption` com `ink-muted`.
- **Espaço.** Bastante respiro: `space-4` de margem na tela, `space-6` entre blocos. O que sobra num card de altura fixa fica no meio, reservado para selos futuros.
- **Forma.** Cantos mais retos, sem chegar ao quadrado: `radius-xs` (4) em selos, `radius-sm` (6) em campos e miniaturas, `radius-md` (8) em cards, `radius-lg` (12) no topo dos painéis. Redondo (`radius-pill`) só no microfone e nos botões de ícone. Uma única sombra, `shadow-card`. Sem gradientes.
- **Contraste.** Todo texto passa de 4,5:1 sobre o seu fundo nos dois temas.

## Movimento e toque

A sensação de fluidez vem daqui. Ainda não são tokens (o sistema não tem família de movimento), então valem estas regras:

- **Durações:** 160 ms para toques e hover; 240–320 ms para cards entrando e painéis subindo.
- **Curva:** `cubic-bezier(0.2, 0.8, 0.2, 1)`, que entra rápido e assenta devagar.
- **Sugestões do concierge trocam sozinhas** a cada 5 s, entrando pela direita (24 px e opacidade). Sem indicador de etapas.
- **O microfone pulsa:** dois anéis que se expandem e somem, sem parar.
- **Painéis sobem de baixo** (sheet), com alça e paradas de altura.
- **Anime só posição (`transform`) e opacidade.** Nunca altura, largura ou sombra.
- **Vibração leve** (Haptics do Capacitor) ao dar estrela e ao salvar. Nunca em rolagem.
- **Respeite "reduzir movimento":** com ele ligado, nada se move.

## Como usar no app (Angular + Ionic + Capacitor)

Os tokens viram variáveis CSS com o mesmo nome (`--mar`, `--surface`, `--radius-md`...). No Ionic, aponte as variáveis dele para as nossas, num único lugar:

| Variável do Ionic | Token do Concital |
| --- | --- |
| `--ion-color-primary` | `mar` |
| `--ion-color-primary-contrast` | `on-mar` |
| `--ion-background-color` | `surface` |
| `--ion-text-color` | `ink` |
| `--ion-card-background` | `surface-raised` |
| `--ion-border-color` | `line` |
| `--ion-font-family` | família `sans` |

Peças do Ionic que já entregam o comportamento: o modal em formato *sheet* (com `breakpoints` e alça) para o painel de relatos, o segmento para "Mais estrelas / Recentes", a rolagem infinita e o "puxar para atualizar". Para listas muito longas, a rolagem virtual do Angular CDK. A fonte vem do Google Fonts (Plus Jakarta Sans 400, 500, 600 e 700) até haver arquivos próprios.

## Componentes

- **PratoCard** — a sugestão do concierge: prato, lugar, miniatura, relato com mais estrelas e bom saber. Altura fixa, card inteiro tocável.
- **NavFlutuante** — o menu de ícones solto da borda, com o item ativo em bloco azul.
- **Microfone** — o botão redondo e pulsante, fixo acima do menu.
- **Relato** — o post do painel de relatos, com estrela, responder e citação da mensagem respondida.
- **CampoResposta** — o campo com os ícones de limpar e enviar dentro dele.

## Iconografia e marca

Ainda não há logo: o nome "Concital" aparece em Plus Jakarta Sans 700, cor `ink`. Ícones de contorno com traço de 1,75 px, na cor do texto ao lado; até haver um conjunto próprio, use os Ionicons no estilo *outline*.

## O que falta

- Logo e símbolo.
- Fotos dos pratos: padrão de enquadramento e luz.
- Selos do meio do card (listas, faixa de preço, ocasião).
- Telas: microfone em ação e onboarding.
- A Plus Jakarta Sans como arquivos, em vez do Google Fonts.
