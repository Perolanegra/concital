# Concital — design system

> **Versão 3, em uso no app,** que lê `tokens.css` direto desta pasta. Para ver os componentes, abra
> `components/<Componente>/preview.html` no navegador; a tela inteira está em `telas/tela-inicial.html`.

O Concital é um concierge digital de Salvador: indica o prato certo no lugar certo, com base em relatos de quem foi. A marca é **elegante, mas próxima**. Fica num meio-termo entre o concierge de hotel e o boteco: cuidadosa na forma e simples no jeito de falar. Tudo nela precisa parecer fluido e intuitivo.

Esta versão reflete a direção nova da tela inicial: tema claro Milho com dendê, a bola do concierge e o menu em losango. As telas de detalhe do prato e de relatos ainda não foram redesenhadas nessa direção; os componentes delas já usam os tokens novos. Veja "O que falta" no fim.

## Voz e conteúdo

- **Fale como um anfitrião que conhece a cidade.** Frases curtas, na segunda pessoa, sem gíria forçada. Ex.: "Pra hoje, comecei por aqui."
- **O prato vem antes do lugar.** O card abre pelo prato ("Lambreta") e só depois diz onde ("Piauí").
- **Detalhe concreto no lugar de adjetivo.** "Caldo limpinho, lambretas grandes" vale mais que "excelente". Preço e porção sempre que houver.
- **O que pode estragar a ida aparece antes de sair de casa.** "Só Pix e dinheiro" fica no card.
- **O concierge explica cada escolha** numa frase que começa pelo motivo: "**Porque** cabe no orçamento."
- **A voz da comunidade é o relato com mais estrelas.** É ele que aparece no card e alimenta o concierge, sempre com o autor.
- **Sem exagero:** nada de "imperdível", pontos de exclamação em série ou emoji.

## A bola é o concierge

Ele se chama **Conci**, e está em todas as telas. Quem ele é e as regras dele estão em [`docs/conci.md`](../conci.md).

- **O concierge tem um corpo: a bola.** Onde ele sugere, fala, ouve ou pensa, a bola aparece. Na tela inicial ela é grande e diz o prato e o lugar; nas outras telas pode ser média ou pequena.
- **Toda interação com o concierge mostra a bola de algum jeito.** O tamanho muda com o peso do momento. O que não muda: é redonda, sem contorno, tem um brilho laranja em volta e está sempre se mexendo.
- **A bola é um sol.** A superfície gira devagar, a coroa em volta pulsa e pequenas estrelas piscam ao redor. Mora na imagem `assets/bola-sol.jpg`, nos tokens `bola-*` e no componente `BolaFundo` do app. Adaptado de "Major Sun", de reyrojo2 (uiverse.io, licença MIT).
- **O corpo muda com o que ele faz.** O sol é a base: ao ouvir, raciocinar, duvidar ou discordar, ele se recolhe numa faísca e vira outra forma, e no fim volta. Enquanto raciocina, a tela anoitece; com a resposta, amanhece. Veja o componente ConciergePresenca.
- **Tamanhos:** `size-bola-hero` (300 px, e até 264 em telas baixas) na tela inicial e no novo relato; `size-bola-busca` (300 px) na de busca; `size-bola-media` (120 px) e `size-bola-pequena` (44 px) são propostas para as próximas telas.

## Fundamentos visuais

- **Cor: Milho com dendê.** Tema claro e quente, de comida. O fundo é amarelo assumido, não bege: manteiga em cima (`surface-raised`), milho no meio (`surface`) e sol embaixo (`surface-sun`). O texto é café (`ink`, `ink-muted`), nunca preto. O vermelho do dendê (`destaque`) é a cor de ação: microfone, losango do menu, "Porque" do concierge, item ativo e links. O caramelo (`dende`) marca a comida: selo de carro-chefe, estrelas e bom saber, com `dende-fill` no preenchimento.
- **Fundo com degradê.** As telas não são chapadas: um degradê radial sobe do pé da tela, do sol para o milho e a manteiga. Classe `.cc-screen` no bundle. O calor fica embaixo, onde estão o microfone e o menu.
- **Duas linhas curvas de fundo.** Arcos finos de 1 px em dendê quase transparente (9% e 12%), com o mesmo centro, abaixo da tela. O de cima passa pelo selo do bom saber e some junto com ele quando os dados do prato entram na bola; o de baixo passa pelo microfone e fica sempre. Ficam atrás de tudo e nunca cruzam uma linha de texto.
- **Onde cada cor de texto pode ficar.** `ink` e `ink-muted` valem em qualquer ponto do degradê. `destaque` e `dende` como texto só sobre `surface` e `surface-raised`: sobre `surface-sun` ficam abaixo de 4,5:1.
- **Pertencer à tela, não colar nela.** Nada de relevo, luz interna ou contorno grosso. O que flutua se separa pela sombra, que tem a cor do próprio elemento: o brilho (`bola-halo`) na bola, `shadow-acao` no microfone, `shadow-brilho` no losango. Cards e a barra do menu usam sombra em café (`shadow-card`, `shadow-float`).
- **Sem botões dentro dos cards.** O card inteiro é o toque; a bola inteira também. Botões cheios em `destaque` são só o microfone, o losango e as ações de uma conversa com o Conci (`app-botao solid`).
- **Tipografia.** Cinco famílias, cada uma com um papel. A **Google Sans** (700) é a dos títulos: o título da tela (`display`), e o nome do prato (`title`). A **Quicksand** (pontas redondas) é a voz do Conci fora da bola, sempre leve, porque em 700 ela se confunde com as outras: em 500, o que ele pergunta numa conversa (`conci`) e a frase que explica a escolha (`why`, "**Porque** …"). A **Julius Sans One** (em teste) é a de tudo o que está escrito dentro da bola (`bola-abre`, `bola-fala`, `bola-prato`, `bola-lugar`); só tem o peso 400, então quem engrossa a letra é um contorno na cor do texto (`--traco-bola`, e `--traco-bola-prato` no nome do prato), nunca o negrito falso do navegador. A **Montserrat** é a do texto: lugar, relatos, metadados e rótulos. A **Plus Jakarta Sans** é o acento: o subtítulo da tela inicial (`subtitle`), o selo de carro-chefe (`label`) e a segunda linha do balão de dica. Bairro, data e metadados em `caption` com `ink-muted`. Título nunca vai em Montserrat; texto corrido nunca vai em Google Sans.
- **Espaço.** `space-6` (24 px) de margem lateral em todas as telas, inclusive na barra do menu e no painel de relatos; `space-6` também entre blocos.
- **Tamanho de tela.** Tudo é desenhado em 390 × 844 (um iPhone comum). O que não cabe rola por dentro da tela, com o fundo parado. Na tela inicial, as folgas e a bola encolhem antes disso (a bola até 264 px), para o microfone continuar à vista no Safari do iPhone, que deixa 664 px de altura. Até 800 px, só o nome do lugar fica embaixo da bola: o resto já entra nela.
- **Forma.** O que é do concierge é redondo: a bola, o microfone e as ondas (`radius-pill`); o convite para conversar com ele é quase (`radius-4xl`). O menu é o único losango (`radius-2xl`), e a barra dele acompanha (`radius-3xl`). O que organiza conteúdo é mais reto: `radius-md` em cards e fotos, `radius-sm` em campos, `radius-xl` nos cards de relato.
- **Seções do detalhe.** Endereço, Fotos da galera e Combina com ficam separados por uma linha `divider` com 20 px de respiro.
- **Chips.** Todos com a mesma altura (30 px), em pílula, preenchidos e sem contorno: `glass` para informação, `tint-destaque` para o bom saber.
- **Rolagem.** Barra de 4 px em `scroll-thumb`, arredondada, sem trilho.
- **Contraste.** Todo texto fora da bola passa de 4,5:1 sobre o seu fundo. Dentro da bola, o texto pequeno ainda não passa nas partes claras: veja "O que falta".
- **Tema único, por enquanto.** O tema escuro Azulejo à noite e o Azulejo claro saíram: a direção atual é clara e quente. Um tema escuro pode voltar depois, com os mesmos nomes de token.

## Movimento e toque

Ainda não são tokens (o sistema não tem família de movimento), então valem estas regras:

- **Durações:** 160 ms para toques e hover; 240–320 ms para entradas e para a barra do menu abrindo.
- **Curva:** `cubic-bezier(0.2, 0.8, 0.2, 1)`, que entra rápido e assenta devagar.
- **A bola está sempre viva:** a superfície do sol dá a volta em 22,5 s, a coroa pulsa a cada 5 s e as estrelas piscam entre 1,5 e 4 s.
- **O concierge troca de forma** em menos de 1 s: a atual se recolhe (400 ms), a faísca do sol pisca e a próxima nasce dela (560 ms). A noite cai e amanhece em 720 ms.
- **Na tela inicial, a bola troca sozinha** num ciclo de 9 s: a frase, depois os dados do prato voando para dentro dela enquanto ela respira (4%), depois tudo de volta. Não há hover no celular, então nada depende dele.
- **O microfone pulsa:** duas ondas em `pulse-destaque` saem dele e somem (2,8 s), por trás do texto.
- **O menu gira:** no toque, o losango dá duas voltas no anti-horário, o ícone pula e vira "mais", a barra abre e o "Novo relato" fica em foco por uns 3 s, com véu, halo e balão. Ao fechar, a barra recolhe e o losango volta no sentido horário.
- **Painéis sobem de baixo** (sheet), com alça e paradas de altura.
- **Operações seguem um padrão só** (veja o componente ConciergeFala): o Conci fica no lugar, e cada pergunta sai de dentro dele num card, com um véu atrás; o botão surge quando há resposta. No app, são as classes `cc-motion` (`src/theme/motion.scss`), com 80 ms entre um elemento e outro.
- **Anime posição (`transform`) e opacidade.** Nunca altura, largura ou desfoque.
- **Vibração leve** (Haptics do Capacitor) ao dar estrela e ao salvar. Nunca em rolagem.
- **Respeite "reduzir movimento":** com ele ligado, nada se move.

## Como usar no app (Angular + Ionic + Capacitor)

Os tokens viram variáveis CSS com o mesmo nome (`--destaque`, `--surface`, `--radius-md`...). No Ionic, aponte as variáveis dele para as nossas, num único lugar:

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

- **BolaConcierge** — a presença do concierge, em três tamanhos; na tela inicial, fala o prato e o lugar e recebe os dados do prato.
- **Microfone** — o círculo cheio em `destaque` com ondas, entre a bola e o menu.
- **MenuLosango** — o menu: um losango com garfo e faca que gira, abre a barra e vira o botão de novo relato.
- **PratoCard** — o card de prato, lugar, relato e bom saber. Saiu da tela inicial; fica para listas.
- **RelatoDestaque** — o relato com mais estrelas no detalhe: abre o painel.
- **ConciergeFala** — a bola que pergunta e conduz uma operação, como contar como foi.
- **ConciergeMovimento** — como ele se move em cada estado: deriva, mola, espiral, cometa, salto e os outros.
- **ConciergePresenca** — o corpo do concierge, que muda com o estado dele: ouvindo, entendendo, procurando, decidindo, respondendo, em dúvida, discordando ou sem nada para indicar.
- **ConciIcone** — o Conci em miniatura, como linhas de voz, nas telas em que ele não conduz.
- **Chip** — pílulas de informação e de bom saber, todas da mesma altura.
- **Relato** — cada post do painel, como card solto, com estrela, responder e citação.
- **CampoResposta** — o campo com os ícones de limpar e enviar dentro dele.

## Iconografia e marca

Ainda não há logo: o nome "Concital" aparece em Google Sans 700, cor `ink`. Ícones de contorno com traço de 1,75 px, na cor do texto ao lado; até haver um conjunto próprio, use os Ionicons no estilo *outline*. Voltar é sempre a seta com haste (`shared/ui/seta-voltar.ts`), em `destaque`, num botão quadrado de 44 px com fundo `surface-raised`, fio `line` e canto `radius-sm`.

O primeiro ícone próprio é o do menu: um garfo de três dentes e uma faca de lâmina curva, cruzados em X, que viram um "mais" quando o menu abre. É comida, não briga: nada de espadas. Os próximos ícones próprios seguem o mesmo traço, redondo e branco sobre `destaque`.

## O que falta

- **Contraste do texto dentro da bola.** Com `shadow-bola-texto`, o branco fica perto de 6:1 na maior parte, mas cai para uns 4:1 quando uma mancha clara do sol passa por trás (10% a 20% da área).
- **A bola nas outras telas:** média e pequena são propostas, sem tela desenhada.
- **Tela de novo relato:** o "mais" do menu ainda não leva a lugar nenhum.
- **Detalhe do prato e relatos** redesenhados no tema novo; hoje só os componentes trocaram de cor.
- Logo e símbolo.
- Fotos dos pratos: padrão de enquadramento e luz.
- Telas: microfone em ação, Salvos, Perfil e onboarding.
- Google Sans, Montserrat e Plus Jakarta Sans como arquivos, em vez do Google Fonts.
