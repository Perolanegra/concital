# Próximos passos (atualizado em 2026-12-15)

Padrões obrigatórios em `docs/arquitetura.md`: DDD lite, reatividade (RxJS + signals, NgRx quando
precisar), OOP com factories, tipagem forte, CSS em BEM, e API em Go no modelo do DepiRoll.

## Feito

- Documentação em `docs/`: plano, catálogo (CSV), design system v1, `README.md` e `CLAUDE.md`.
- Repositório público: github.com/Perolanegra/concital. Fluxo de Git no `CLAUDE.md`: branch com prefixo, Conventional
  Commits, PR revisado, histórico linear. A CI (`.github/workflows/ci.yml`) usa o Nx: `nx affected -t vet test
  build` roda só o que o PR afetou, com o cache do Nx guardado entre execuções; não é preciso rodar o build antes de
  abrir o PR. Localmente: `npm install` na raiz e `npx nx test app`, `npx nx serve api`, `npm run affected`.
- **App** (`app/`): Angular 21, Ionic 9.1, Capacitor 9.2 e `@capacitor/haptics`.
  - **Tema:** os tokens vêm direto de `docs/design-system/tokens.css` (fonte única, por `@use`); as
    variáveis do Ionic apontam para eles em `src/theme/ionic.scss`. Há tema claro e escuro, seguindo o
    sistema (atributo `data-theme`).
  - **Componentes do design system:** PratoCard (o "Porque" e o bom saber só aparecem quando há),
    NavFlutuante e Microfone (com o pulso; tocar ainda só avisa que a voz vem depois).
  - **Telas:**
    - Concierge: título, os carros-chefes trocando a cada 5 s e o microfone;
    - Explorar: os 18 pratos;
    - Salvos e Perfil: só os textos de vazio.
  - **Contexto `catalog`** (`src/app/catalog/`, DDD lite):
    - `domain/`: entidades imutáveis com factories (`Dish.create`…) e a porta `CatalogRepository`, que
      devolve `Observable`;
    - `infrastructure/`: DTO, mapper e a semente;
    - `application/`: a `CatalogFacade`, com o estado em união discriminada e signals via `toSignal`;
    - `provideCatalog()`, registrado na rota das telas (fora do bundle inicial).
  - **Telas** em `src/app/features/`. O Concierge troca as sugestões com `interval()` em signal.
  - **CSS em BEM** (`cc-prato-card__dish`, `cc-nav__link[aria-current]`, `concierge-page__mic`).
  - **Design system v2 aplicado** (Azulejo à noite):
    - tema noite como padrão (`data-theme="noite"`), Montserrat e Plus Jakarta Sans;
    - fundo em degradê parado no shell;
    - menu de vidro que respira, microfone translúcido com ondas;
    - Concierge com saudação pela hora ("Boa noite · Salvador", um `timer` do RxJS em signal).
  - **Transição entre telas** (`layout/screen-motion.ts` e `screen-transition.ts`), por plataforma:
    - iOS: dissolve entre as áreas do menu; o detalhe desliza por cima, e arrastar da borda volta;
    - Android (Material 3): "fade through" entre as áreas e "shared axis" ao abrir e voltar do detalhe;
    - as telas são transparentes sobre o degradê do shell, então a que sai some antes de a outra aparecer. Uma tela
      que se empilha leva `data-screen="detail"` no host e fundo opaco (`--screen-background`);
    - com "reduzir movimento", o Ionic não anima nada (`app.config.ts`).
  - **Catálogo semente:** `npm run seed` gera `public/catalogo/salvador.json` a partir do CSV. O que o CSV
    não tem fica `null`.
  - **Testes:** `npm test` (10, Vitest: domínio, mapper, facade e card) e `npm run test:scripts` (4, o
    conversor do CSV). Bundle inicial: 499 KB (orçamento 500 KB).
  - **Ionic 9:** importe cada componente da entrada dele (`@ionic/angular/ion-content`,
    `@ionic/angular/toast-controller`, `@ionic/angular/provide`…). O `@ionic/angular/standalone` não existe
    mais.

- **API** (`api/`, Go 1.27, ver `api/README.md`):
  - contexto `catalog` em camadas (domínio com factories, caso de uso, repositório pgx, `httpapi`);
  - migrações `0001_catalog` (lugares, pratos, relatos, listas, busca em português) e `0002_people`
    (usuários e interações);
  - RLS com `SET LOCAL app.current_user` numa transação por requisição;
  - `GET /api/v1/catalog` no mesmo formato da semente;
  - `cmd/devdb`: Postgres 18 embutido, sem Docker;
  - testes: 7 (domínio, HTTP, e SQL + RLS contra Postgres real).
- **App lendo a API:** `npm run start:api` (com `go run ./cmd/devdb` e `go run ./cmd/api` no ar). O
  `HttpCatalogRepository` lê o endereço do ambiente (`environment.api.ts`: `api/v1/catalog`; padrão: o JSON
  semente), e o `ng serve` encaminha `/api` para `127.0.0.1:8080`. Sem resposta em 10 s, a tela mostra o
  erro. No WSL, conexão para porta fechada fica pendurada ~2 min em vez de ser recusada; o timeout do app
  cobre isso.

## Próximo

1. **Login:** JWT próprio + argon2id (modelo DepiRoll), preenchendo o `app.current_user` do RLS.
2. **Fase 3, catálogo navegável** (referência visual em `docs/design-system/telas/`):
   - ~~detalhe do prato~~ feito (rota `/prato/:id`, aberta pelo card do Concierge e do Explorar, sem o menu):
     Chip, RelatoDestaque e Endereço. Só aparece o que o catálogo tem: Fotos da galera, Combina com e a média de
     estrelas do prato esperam dados (fotos, pares e nota não existem no catálogo); salvar e "fui" esperam o login;
   - detalhe do lugar;
   - filtros do Explorar por bairro, lista e tipo;
   - salvar com vibração (Haptics).
3. ~~Painel de relatos~~ feito: sheet do Ionic aberto pelo RelatoDestaque, Relato e CampoResposta, ordenar por Mais
   estrelas / Recentes (`Dish.reportsBy`). Os relatos ganharam `createdAt` opcional (a semente não tem: "Recentes" põe
   os sem data no fim). Dar estrela e responder esperam o login e a comunidade (Fase 5): hoje, um aviso.

## Design system v3 (direção visual nova, 2026-12-15)

O visual do app vai mudar. A direção nova está em `docs/design-system-v3/` e **ainda não foi aplicada**: o app
continua lendo `docs/design-system/tokens.css` (v2, Azulejo à noite). A tela de referência, com as animações, é
`docs/design-system-v3/telas/tela-inicial.html`.

O que ficou decidido:

- **Tema único, claro e quente: Milho com dendê.** Fundo amarelo em degradê (manteiga, milho, sol), texto café,
  vermelho do dendê como cor de ação e caramelo para o que é comida. Os temas Azulejo (noite e claro) saem.
- **A bola é o concierge.** Na tela inicial ela fala "Hoje é dia de [prato] no [lugar]" e, num ciclo de 9 s,
  recebe os dados do prato. Toda interação com o concierge mostra a bola de algum jeito, em outros tamanhos.
  **O fundo dela é provisório** e pode mudar sem mexer no resto.
- **Menu em losango** no lugar do menu em pílula: um losango com garfo e faca que gira, abre a barra e vira o
  "mais" de novo relato, com o "Novo relato" em foco por uns 3 s.
- **Microfone cheio em dendê,** com as ondas passando por trás do texto.
- **Duas linhas curvas de fundo:** a de cima passa pelo bom saber e some junto com ele; a de baixo, pelo microfone.

### Para aplicar no app, nesta ordem

1. **Tokens.** Trocar o conteúdo de `docs/design-system/` pelo de `docs/design-system-v3/` e apagar a pasta v3, num
   PR com os ajustes que o app pedir para não quebrar:
   - saem `glass-nav`, `shadow-float-peak` e os temas `noite` e `claro` (`data-theme`);
   - entram `surface-sun`, `pulse-destaque`, `veil`, `on-ink`, `on-ink-muted`, `bola-*`, `on-bola`, `shadow-bola`,
     `shadow-bola-sm`, `shadow-bola-texto`, `shadow-acao`, `shadow-brilho`, `shadow-foco`, `shadow-tip`,
     `radius-2xl`, `radius-3xl` e a família `size-*`;
   - `focus` passa a ser `ink`, e `on-destaque` passa a ser branco;
   - rever `src/theme/ionic.scss` (os números RGB do Ionic) e o degradê do shell (`.cc-screen` no bundle do v3).
2. **Microfone:** 80 px, cheio em `destaque`, ícone em `on-destaque`, ondas em `pulse-destaque` até 1,5 vez.
3. **MenuLosango** no lugar do NavFlutuante. O estado (fechado, abrindo com foco, aberto) fica num signal; o foco
   de 3 s sai com `timer` do RxJS; com "reduzir movimento", abre e fecha sem giro. O protótipo usa `radio` +
   `label` só para rodar sem script.
4. **BolaConcierge e a tela inicial:** a bola com a frase, o ciclo de 9 s com `interval`, os dados do prato fora e
   dentro dela, o "Porque" sempre do lado de fora e as duas linhas curvas. O PratoCard sai do Concierge e continua
   no Explorar.
5. **As outras telas no tema novo:** Explorar, Salvos, Perfil, detalhe do prato e painel de relatos. Os componentes
   delas já estão recoloridos em `docs/design-system-v3/components/`; as telas ainda não foram redesenhadas.
6. **Regra de movimento do `CLAUDE.md`:** a abertura do menu é uma sequência longa (uns 1,5 s até a barra abrir)
   e não cabe em "240–320 ms para entradas". Registrar a exceção quando o menu entrar no app.

### Pendências de design

- **Contraste do texto pequeno dentro da bola:** em branco sobre o degradê atual fica perto de 3:1; o mínimo é
  4,5:1. Resolver junto com o fundo definitivo.
- **Fundo definitivo da bola.**
- **Tela de novo relato:** o "mais" do menu ainda não leva a lugar nenhum.
- **Detalhe do prato e relatos** redesenhados na direção nova. O desenho antigo está em
  `docs/design-system/telas/`.
- **A bola nas outras telas:** os tamanhos de 120 px e 44 px são proposta, sem tela desenhada.
- **Telas que faltam:** microfone em ação, Explorar, Salvos, Perfil e onboarding.
- **Marca:** logo e símbolo, padrão das fotos dos pratos, e as fontes como arquivos em vez do Google Fonts.

## Bloqueios

- **Capacitor:** a CLI 9 exige Node 24 (o WSL está no 22). O `capacitor.config.ts` foi escrito à mão.
  `cap add android`/`ios` e `cap sync` esperam o Node 24 (`nvm install 24`).
- **PATH do Go:** o Go está em `~/.local/go`; acrescente `export PATH="$HOME/.local/go/bin:$PATH"` ao
  `~/.bashrc` (não pude editar o arquivo daqui).
- **Microfone:** decidir como a fala vira texto (no aparelho ou no servidor).
