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

- **Cor: Azulejo à noite.** O tema padrão é escuro, no azul profundo dos azulejos do Pelourinho (`surface`), com cards um tom acima (`surface-raised`). O texto nunca é preto nem branco puro: `ink` é um branco azulado, `ink-muted` um azul acinzentado. O dendê é a cor de ação (`destaque`): ícones do menu, "Porque" do concierge, links, microfone e foco. O dendê também marca a comida (`dende`, `dende-fill` nas estrelas): selo de carro-chefe, estrelas e bom saber. `soft` é o fundo das fotos, do avatar e do hover.
- **Fundo com degradê.** As telas não são chapadas: o fundo sobe do canto de baixo à direita (`#2b57b2`) para o de cima à esquerda (`#0a1c47`), com um calor leve de dendê no canto de baixo. Classe `.cc-screen` no bundle. É o único degradê de fundo; nos componentes, só o relato com mais estrelas tem degradê.
- **Pertencer à tela, não colar nela.** Nada de relevo, luz interna ou contorno grosso em elementos que flutuam. Microfone, item ativo do menu, aba ativa e chips usam preenchimento translúcido (`tint-destaque`, `glass`) em vez de contorno; o menu usa `glass-nav` com desfoque. A separação vem da sombra macia em duas camadas.
- **Tema claro (Azulejo claro).** Gira em torno do noturno, com os mesmos nomes de token: fundo azul bem clarinho, texto azul-marinho e o azulejo como `destaque`. Ainda em ajuste; o noturno é o padrão.
- **Sem botões dentro dos cards.** O card inteiro é o toque. Botões cheios em `destaque` são raros; ações secundárias são botões de ícone sem fundo.
- **Tipografia.** Duas famílias. A **Montserrat** é a principal: títulos (`display` e `title` em 700), nome do prato, lugar, relatos, textos e os rótulos de seção em caixa alta (`section`: Endereço, Fotos da galera, Combina com). A **Plus Jakarta Sans** é o acento, em três lugares só: o subtítulo da tela inicial (`subtitle`, 500, `ink-muted`), a frase do concierge (`why`, "**Porque** …") e o selo de carro-chefe (`label`). Bairro, data e metadados em `caption` com `ink-muted`.
- **Espaço.** Bastante respiro: `space-6` (24 px) de margem lateral em todas as telas, inclusive no menu flutuante e no painel de relatos; `space-6` também entre blocos.
- **Tamanho de tela.** Tudo é desenhado em 390 × 844 (um iPhone comum). O que não cabe rola por dentro da tela, com o fundo parado e a barra de rolagem escondida; no painel de relatos, só a lista rola. O que sobra num card de altura fixa fica no meio, reservado para selos futuros.
- **Forma.** Duas famílias de canto. O que organiza conteúdo é mais reto: `radius-md` (8) no card do concierge e na foto grande, `radius-sm` (6) em campos e no selo de carro-chefe. O que flutua e se toca é redondo: `radius-xl` (14) nos cards de relato, `radius-pill` no microfone, no menu, no item ativo e nos chips.
- **Sombras.** `shadow-card` (duas camadas, curta e longa) nos cards; `shadow-card-hover` no toque, junto com subir 1–2 px; `shadow-float` no menu, que respira até `shadow-float-peak`.
- **Seções do detalhe.** Endereço, Fotos da galera e Combina com ficam separados por uma linha `divider` com 20 px de respiro. Divisor, não expansor: as seções são curtas e esconder custaria toques.
- **Chips.** Todos com a mesma altura (30 px), em pílula, preenchidos e sem contorno: `glass` para informação, `tint-destaque` para o bom saber, com ícone de alerta.
- **Rolagem.** Barra de 4 px em `scroll-thumb`, arredondada, sem trilho.
- **Contraste.** Todo texto passa de 4,5:1 sobre o seu fundo nos dois temas. Em Ionic, o tema padrão entra como `dark` e o claro como alternativo.

## Movimento e toque

A sensação de fluidez vem daqui. Ainda não são tokens (o sistema não tem família de movimento), então valem estas regras:

- **Durações:** 160 ms para toques e hover; 240–320 ms para cards entrando e painéis subindo.
- **Curva:** `cubic-bezier(0.2, 0.8, 0.2, 1)`, que entra rápido e assenta devagar.
- **Sugestões do concierge trocam sozinhas** a cada 5 s, entrando pela direita (24 px e opacidade). Sem indicador de etapas.
- **O microfone pulsa:** duas ondas preenchidas em `tint-destaque` que saem dele e somem (2,8 s), sem linha.
- **O menu respira:** a sombra cresce e volta a cada 4,5 s, com um brilho leve de dendê no pico. Mostra que está ativo sem chamar atenção.
- **Painéis sobem de baixo** (sheet), com alça e paradas de altura.
- **Anime posição (`transform`) e opacidade.** Nunca altura ou largura. Sombra só na respiração do menu e no toque dos cards.
- **Vibração leve** (Haptics do Capacitor) ao dar estrela e ao salvar. Nunca em rolagem.
- **Respeite "reduzir movimento":** com ele ligado, nada se move.

## Como usar no app (Angular + Ionic + Capacitor)

Os tokens viram variáveis CSS com o mesmo nome (`--mar`, `--surface`, `--radius-md`...). No Ionic, aponte as variáveis dele para as nossas, num único lugar:

| Variável do Ionic | Token do Concital |
| --- | --- |
| `--ion-color-primary` | `destaque` |
| `--ion-color-primary-contrast` | `on-destaque` |
| `--ion-background-color` | `surface` |
| `--ion-text-color` | `ink` |
| `--ion-card-background` | `surface-raised` |
| `--ion-border-color` | `divider` |
| `--ion-color-secondary` | `dende` |
| `--ion-font-family` | família `sans` (Montserrat) |

Peças do Ionic que já entregam o comportamento: o modal em formato *sheet* (com `breakpoints` e alça) para o painel de relatos, o segmento para "Mais estrelas / Recentes", a rolagem infinita e o "puxar para atualizar". Para listas muito longas, a rolagem virtual do Angular CDK. As fontes vêm do Google Fonts (Montserrat e Plus Jakarta Sans, 400 a 700) até haver arquivos próprios.

## Componentes

- **PratoCard** — a sugestão do concierge: prato, lugar, miniatura, relato com mais estrelas e bom saber. Altura fixa, card inteiro tocável.
- **NavFlutuante** — o menu em pílula translúcida, solto da borda, que respira; item ativo num círculo `tint-destaque`.
- **Microfone** — o círculo translúcido com ondas, fixo acima do menu.
- **RelatoDestaque** — o relato com mais estrelas no detalhe: card com degradê de dendê, abre o painel.
- **Chip** — pílulas de informação e de bom saber, todas da mesma altura.
- **Relato** — cada post do painel, como card solto, com estrela, responder e citação da mensagem respondida.
- **CampoResposta** — o campo com os ícones de limpar e enviar dentro dele.

## Iconografia e marca

Ainda não há logo: o nome "Concital" aparece em Montserrat 700, cor `ink`. Ícones de contorno com traço de 1,75 px, na cor do texto ao lado; até haver um conjunto próprio, use os Ionicons no estilo *outline*.

## O que falta

- Logo e símbolo.
- Fotos dos pratos: padrão de enquadramento e luz.
- Selos do meio do card (listas, faixa de preço, ocasião).
- Telas: microfone em ação e onboarding.
- Montserrat e Plus Jakarta Sans como arquivos, em vez do Google Fonts.
