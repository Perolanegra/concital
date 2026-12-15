# Próximos passos (atualizado em 2026-12-15)

Padrões obrigatórios em `docs/arquitetura.md`: DDD lite, reatividade (RxJS + signals, NgRx quando
precisar), OOP com factories, tipagem forte, CSS em BEM, e API em Go no modelo do DepiRoll.

## Feito

- Documentação em `docs/`: plano, catálogo (CSV), design system v1, `README.md` e `CLAUDE.md`.
- Repositório privado: github.com/Perolanegra/concital. Commits no formato `(feat|chore|bugfix|hotfix): …`.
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
   - detalhe do prato (`detalhe-do-prato.png`: Chip, RelatoDestaque, seções Endereço e Fotos da galera; salvar e "fui");
   - detalhe do lugar;
   - filtros do Explorar por bairro, lista e tipo;
   - salvar com vibração (Haptics).
3. **Painel de relatos** (`relatos.png`: sheet do Ionic, Relato e CampoResposta, ordenar por Mais estrelas / Recentes).

## Bloqueios

- **Capacitor:** a CLI 9 exige Node 24 (o WSL está no 22). O `capacitor.config.ts` foi escrito à mão.
  `cap add android`/`ios` e `cap sync` esperam o Node 24 (`nvm install 24`).
- **PATH do Go:** o Go está em `~/.local/go`; acrescente `export PATH="$HOME/.local/go/bin:$PATH"` ao
  `~/.bashrc` (não pude editar o arquivo daqui).
- **Microfone:** decidir como a fala vira texto (no aparelho ou no servidor).
