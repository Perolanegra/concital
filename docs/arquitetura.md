# Arquitetura e padrões de implementação

Os padrões valem para o app (Angular) e para a API (Go). Além das boas práticas de engenharia e das do
Angular, adotamos:

- **DDD lite:** contextos de domínio separados, entidades com regras, e camadas de domínio, aplicação,
  infraestrutura e interface. Sem cerimônia (sem eventos de domínio, CQRS ou agregados elaborados até
  haver necessidade).
- **Reatividade:**
  - no app, fluxos de dados como `Observable` (RxJS), com `signals` na ponta da tela;
  - NgRx (SignalStore primeiro, Store global depois) só quando o estado compartilhado pedir.
- **Tipagem forte:** nada de `any`, nem de `as` para calar o compilador.
- **Orientação a objetos** nos dois lados: classes com responsabilidade clara, encapsulamento,
  dependência por abstração e factories para criar objetos válidos.

## Visão geral

```
app (Angular 21 + Ionic + Capacitor)  →  api (Go)  →  Postgres
                                          └→ Claude API (só no servidor)
```

- **Um repositório, duas pastas independentes:** `app/` e `api/`, cada uma com as próprias dependências
  (mesmo modelo do DepiRoll). Commits atômicos de front e back, sem ferramenta de monorepo.
- **O app nunca fala com o banco nem com a Claude API:** só com a API.

## Contextos de domínio

| Contexto | O que cobre |
|---|---|
| `catalog` | Lugar, Prato, Relato, Lista: o catálogo de Salvador |
| `concierge` | Pedido, perfil do quiz, candidatos, sugestões com o motivo |
| `community` | Relatos dos usuários, estrelas, respostas, moderação (Fase 5) |
| `identity` | Usuário, login, preferências |
| `engagement` | Interações: salvou, foi, gostou, não gostou |

Um contexto não importa o interior de outro: conversa pela camada de aplicação (no app, uma facade; na
API, um caso de uso) ou por identificadores.

## App (Angular)

### Pastas

```
src/app/
  <contexto>/
    domain/          entidades, objetos de valor, factories, portas (interfaces dos repositórios)
    application/     facades: o que as telas usam (Observables e signals); orquestra domínio + porta
    infrastructure/  implementações das portas (HTTP, semente JSON), DTOs e mappers DTO → domínio
  features/<tela>/   telas: componentes que só leem facades e emitem intenções
  shared/ui/         componentes do design system (sem regra de domínio)
  layout/            shell e navegação
```

### Regras

- **Domínio sem Angular:** classes e funções puras em TypeScript, sem `inject` nem `HttpClient`; o RxJS só
  aparece no tipo de retorno das portas (`Observable`). Testáveis sem `TestBed`.
- **Entidades criadas por factories:** `Dish.create(props)` valida as regras (ex.: nome obrigatório) e
  devolve um objeto imutável (`readonly`). Comportamento mora na entidade (`dish.topReport()`), não na tela.
- **DTO ≠ domínio:** a forma do JSON (semente ou API) fica em `infrastructure/*.dto.ts`. Um mapper (também
  factory) converte para entidades. Mudou a API, muda só o mapper.
- **Portas são classes abstratas usadas como token de DI** e devolvem `Observable`:
  `abstract class CatalogRepository { abstract catalog(): Observable<Catalog> }`. Trocar a semente pela API
  é trocar o `provide` no `app.config.ts`, sem tocar nas telas.
- **Reatividade sem imperativo:**
  - Dados derivados são `computed()` ou operadores RxJS (`map`, `switchMap`, `combineLatest`), nunca um
    `subscribe` que faz `set` em outro lugar.
  - Fluxos chegam à tela por `toSignal()` (ou `rxResource()` quando dependem de parâmetros); o template
    lê signals.
  - Timers e eventos também são fluxos (`interval`, `fromEvent`), não `setInterval` com `clearInterval`.
  - Sem `subscribe` manual em componente. Quando inevitável, `takeUntilDestroyed()`.
  - Efeitos colaterais (vibrar, navegar, toast) ficam em `effect()` ou em operadores `tap` da facade, não
    espalhados no template.
- **NgRx quando precisar:** estado de tela local fica em signals no componente; estado compartilhado
  entre telas começa como `@ngrx/signals` (SignalStore); `@ngrx/store` + entity só se surgir
  necessidade real (cache normalizado, muitas telas editando o mesmo dado). A facade esconde qual foi
  usado.
- **Ecossistema Angular primeiro:** standalone, `inject()`, `input()`/`output()`, controle de fluxo
  (`@if`, `@for`), `OnPush` em todo componente, rotas preguiçosas (`loadComponent`), interceptors
  funcionais, `HttpClient`, CDK (rolagem virtual), Ionic (sheet, segment, refresher) e Capacitor (Haptics).
  Antes de escrever algo à mão, ver se o Angular, o CDK, o Ionic ou o RxJS já resolvem.
- **Componentes:** os do design system (`shared/ui`) só recebem dados e emitem eventos. As telas
  (`features`) leem facades e não conhecem infraestrutura.
- **Lógica fora dos componentes:** o componente liga signals ao template e repassa intenções. Regra, decisão e derivação
  moram na camada de aplicação (facade) ou no domínio. Fica nele só o que é da view: foco, medida, painel aberto.
  Quando a lógica é de uma tela só, ela vai numa facade da própria tela (`features/busca/search.facade.ts`), registrada em
  `providers` do componente: nasce e morre com ele.
- **Dados no lugar de condicionais:** o que varia por chave (tela, estado, tipo) é um objeto literal tipado com
  `Record<Chave, …>`, para uma chave nova não compilar sem a sua linha, e não um `switch`. Textos e constantes que
  alimentam o app ficam em `*.seed.ts`, e uma factory os transforma em objetos. Ex.: `concierge/domain/guide.seed.ts`.
  Máquina de estados, só quando há transições a controlar.
- **Providers por contexto:** cada contexto expõe um `provide<Contexto>()` (ex.: `provideCatalog()`),
  registrado na rota que o usa, carregada sob demanda, e não no `app.config.ts`. O bundle inicial fica
  enxuto (orçamento do Angular: aviso em 520 KB; subiu de 500 KB com o design system v2, cujo `tokens.css`
  global ficou maior, e 2 KB não justificavam cortar a fonte única).
- **Tipagem:** `strict` do TypeScript e do template; tipos de retorno explícitos em métodos públicos;
  uniões discriminadas para estados (`{ status: 'loading' } | { status: 'ready', … } | { status: 'error', … }`).

### CSS: BEM

- **Bloco, elemento e modificador:** `.cc-prato-card`, `.cc-prato-card__dish`, `.cc-prato-card__badge--…`.
  - Um bloco por componente, com o prefixo `cc-` (Concital) nos componentes do design system
    (`shared/ui`) e o nome da tela nas telas (`.concierge-page__intro`).
  - O elemento é sempre do bloco (`__`), nunca de outro elemento (nada de `bloco__a__b`).
  - Modificador (`--`) é para variante (`.cc-prato-card--compact`).
- **Estado por atributo ARIA quando ele existe:** `.cc-nav__link[aria-current='page']`, `[aria-pressed]`,
  `[aria-expanded]`. Isso evita duplicar o estado numa classe.
- **Especificidade baixa e plana:** uma classe por seletor. Sem aninhar seletores de bloco dentro de
  outros, sem `id`, sem `!important` (exceto a regra global de "reduzir movimento"). O SCSS aninha só para
  escrever `&__elemento` e `&--modificador`.
- **Sem estilo de um componente em outro:** quem posiciona o componente é o pai, pelo seletor do host;
  o interior é do próprio componente (encapsulamento do Angular).
- **Valores só dos tokens:** cor, fonte, espaço e raio vêm das variáveis do design system. Número solto só
  para medida específica do componente descrita no design system (ex.: altura do card, 316 px).

## API (Go)

Mesmo modelo do DepiRoll, em Go.

### Pastas

```
api/
  cmd/api/main.go           monta as dependências (injeção por construtor) e sobe o servidor
  internal/
    <contexto>/
      domain/               entidades (structs com métodos), objetos de valor, factories New…, interfaces dos repositórios
      app/                  casos de uso (serviços): orquestram domínio e repositórios
      postgres/             repositórios em SQL (pgx), implementando as interfaces do domínio
      httpapi/              handlers, DTOs de entrada e saída, mappers DTO ↔ domínio, rotas do contexto
    platform/
      apperr/               núcleo compartilhado de erros (ErrInvalid, ErrNotFound), que os domínios embrulham
      db/                   transação por requisição com SET LOCAL app.current_user
      httpx/                JSON, erros no formato da API, middleware transacional (resposta só sai depois do commit)
      migrate/              aplica db/init e db/migrations em ordem, uma vez só
      devpg/                Postgres embutido para testes e para o banco local
      config/               variáveis de ambiente
  cmd/api, cmd/migrate, cmd/seed, cmd/devdb
  db/migrations/            0001_init.sql, 0002_…sql: numeradas, aplicadas em ordem
```

### Regras

- **OOP em Go:** structs com métodos e campos não exportados quando há regra (encapsulamento); interfaces
  pequenas, definidas por quem usa (o domínio define `DishRepository`, o `postgres` implementa);
  composição no lugar de herança.
- **Factories:** `NewDish(...) (Dish, error)` valida as regras; nenhuma entidade inválida circula. Os
  repositórios reconstroem entidades por uma factory própria (`dishFromRow`).
- **Injeção por construtor:** `NewCatalogService(repo DishRepository, …)`. Nada de estado global nem
  `init()` com efeito colateral.
- **`context.Context`** em toda chamada de I/O.
- **Erros:** de domínio, tipados (`ErrDishNotFound`), convertidos para HTTP num lugar só.
- **Postgres:**
  - SQL direto com `pgx`, numa transação por requisição;
  - o usuário vai num `SET LOCAL app.current_user`, e as políticas de RLS do Postgres o leem (defesa em
    profundidade, como no DepiRoll);
  - a API conecta com um papel sem privilégios de dono, para o RLS valer;
  - migrações numeradas em `.sql`;
  - busca textual em português (`to_tsvector('portuguese', …)`); o pgvector fica para a fase da comunidade.
- **Auth:** JWT próprio (access + refresh), senha com argon2id, como no DepiRoll.
- **Claude API:** só no servidor, no contexto `concierge`. O banco filtra os candidatos; a IA escolhe e
  explica; a API descarta qualquer sugestão que não exista no banco. A chave fica em variável de ambiente.
- **Ecossistema:** a biblioteca padrão primeiro (`net/http` com o roteador do Go 1.22+, `log/slog`,
  `encoding/json`); dependências só com motivo (`pgx`, JWT, argon2).
- **Testes:**
  - do domínio, puros, sem banco;
  - dos repositórios e do RLS, contra um Postgres real embutido (`embedded-postgres`, sem Docker nem sudo,
    como no DepiRoll);
  - dos handlers, com `httptest`.

## O app e a API conversam por contrato

- Os DTOs de saída da API e os DTOs do app têm a mesma forma: JSON em `camelCase`, datas ISO 8601.
- O app nunca depende do formato do banco: o mapper do app converte DTO em entidade.
- Erros da API: `{ "code": "...", "message": "..." }`, com o status HTTP correto.
