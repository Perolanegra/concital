# Plano: o comportamento do Conci

Hoje cada estado do Conci já vem com forma e movimento combinados numa tabela (`STATES`). Este plano troca isso por um
motor em que **quem chama diz o que quer**: o estado, a forma, o movimento e o cenário. Nada fica combinado de antemão.
O que se repete vira um comportamento registrado, com nome, para ser reaproveitado. É a base para o raciocínio do Conci
(Fase 4) escolher qualquer combinação.

## Vocabulário

| Termo | O que é | Exemplo |
|---|---|---|
| **Estado** (`ConciState`) | o que ele está fazendo | ouvindo, procurando |
| **Forma** (`Shape`) | o corpo, a animação | `Sun2d`, o anel de fogo |
| **Movimento** (`Motion`) | como ele se desloca | `Comet`, num oito |
| **Cenário** (`Scenario`) | o ambiente em volta | `Night`: a tela escurece e o texto clareia |
| **Comportamento** (`ConciBehavior`) | forma, movimento e cenário juntos | `{ shape: Sun2d, motion: Spring, scenario: Day }` |
| **BehaviorState** | um estado com o seu comportamento | ouvindo, com o comportamento acima |
| **Motor** | quem recebe o pedido e muda o Conci | a `ConciergeFacade` |

## 1. Nomes tipados

Nenhuma chamada usa texto solto. Cada lista é uma constante, e o tipo sai dela:

```ts
export const Shape = { Sun: 'sun', Sun2d: 'sun2d', /* … */ } as const;
export type Shape = (typeof Shape)[keyof typeof Shape];

conci.change(listening(Shape.Sun2d, Motion.Spring, Scenario.Day));
```

`as const` no lugar de `enum`: lê igual (`Shape.Sun2d`), e o valor é o próprio texto, que é o que a API e o lab trocam.

Os nomes descrevem **o visual, não o sentimento**, porque qualquer estado pode usar qualquer forma ou movimento.

### Formas

| Nome | O que é | Hoje no código |
|---|---|---|
| `Sun` | a bola de sol de sempre | `sun` (`BolaFundo`) |
| `Sun2d` | o anel de fogo | `fire` |
| `Universe` | o universo alinhando | `universe` |
| `Neutrons` | os nêutrons girando | `neutrons` |
| `BlackHole` | o buraco negro | `black-hole` |
| `PixelSunConfused` | o solzinho de pixel, confuso | `confused` |
| `PixelSunSad` | o solzinho de pixel, triste | `sad` |

### Movimentos

| Nome | O que é | Termina sozinho? |
|---|---|---|
| `Still` | parado | não |
| `Drift` | flutua devagar, sem destino | não |
| `Spring` | vai de pronto a cada ponto, passa e volta | não |
| `Comet` | varre o espaço num oito | não |
| `Spiral` | dá a volta em torno de uma ideia | não |
| `Hop` | pulinhos, achatando ao cair | não |
| `Leap` | junta energia e salta de uma vez | não |
| `Roll` | rola de um lado para o outro | não |
| `Leaf` | cai balançando e sobe devagar | não |
| `Teleport` | se desfaz e se refaz em outro lugar | não |
| `ShootingStar` | cruza o céu numa curva | não |
| `Infinity` | desenha o infinito em pé (hoje `crossing`) | **sim** |

`Still` substitui o `null` que hoje quer dizer "parado".

### Cenários

| Nome | Ambiente |
|---|---|
| `Day` | tela clara, texto café |
| `Dusk` | a tela começa a escurecer (0,82), texto claro |
| `Night` | noite funda (0,96), texto claro |

O cenário controla tudo o que é do ambiente: o escurecer, o céu atrás da forma quando a tela não escurece, os brilhos em
volta e a cor do texto. É ele que garante o contraste: entre claro e escuro não há meio-termo em que o texto se leia.

### Estados

Os nove de hoje, com os mesmos valores, que são o contrato com a API: `Resting`, `Listening`, `Understanding`,
`Searching`, `Deciding`, `Answering`, `Doubting`, `Disagreeing` e `Empty`. O brilho em volta da forma (o quanto ele está
raciocinando) continua sendo do estado.

## 2. Domínio

```ts
interface ConciBehavior {
  readonly shape: Shape;
  readonly motion: Motion;
  readonly scenario: Scenario;
}

type BehaviorState =
  | { readonly state: ConciState; readonly behavior: ConciBehavior; readonly isShareable: false; readonly lock?: Lock }
  | {
      readonly state: ConciState;
      readonly behavior: ConciBehavior;
      readonly isShareable: true;
      readonly name: BehaviorName;
      readonly description: string;
      readonly lock?: Lock;
    };
```

- **Compartilhável exige nome e descrição.** É uma união: sem eles, não compila.
- **Factories** criam tudo (`ConciBehavior.create`, `BehaviorState.create`) e recusam combinação que não funciona. Cada
  forma diz em que cenários aparece: `Universe`, `Neutrons`, `BlackHole` e `PixelSunConfused` só no escuro; só `Sun` e
  `Sun2d` comportam texto em cima.
- **Identidade:** dois BehaviorStates com o mesmo estado, forma, movimento e cenário são o mesmo. A chave é
  `estado.forma.movimento.cenário`, também tipada.

## 3. O seed dos compartilháveis

Os compartilháveis moram num arquivo só, `concierge/domain/behaviors.seed.ts`, e as telas importam de lá:

```ts
export const BEHAVIORS = defineBehaviors({
  attentiveEar: {
    description: 'Ouve com atenção enquanto a pessoa escreve.',
    state: ConciState.Listening,
    behavior: { shape: Shape.Sun2d, motion: Motion.Spring, scenario: Scenario.Day },
  },
});

conci.change(BEHAVIORS.attentiveEar);
```

### Repetição detectada cedo, não na CI

1. **Nome repetido não compila:** o nome é a chave do objeto, e o TypeScript recusa chave repetida no mesmo objeto.
2. **Combinação repetida falha ao carregar:** `defineBehaviors` monta um `Map` pela identidade e para na hora, dizendo
   quais dois nomes repetem. Aparece no servidor de desenvolvimento, ao salvar o arquivo, e em qualquer teste.
3. **O lab não gera repetido:** ao montar um comportamento que já existe, ele mostra o nome do que existe, em vez de
   gerar outro.

Um comportamento não compartilhável igual a um registrado também é avisado no desenvolvimento: provavelmente deveria usar
o registrado.

## 4. O motor

A `ConciergeFacade` continua sendo um só, para o app inteiro:

| Chamada | Faz |
|---|---|
| `change(behaviorState)` | troca o Conci agora |
| `follow(fluxo)` | acompanha uma sequência, como o raciocínio vindo da API |
| `state`, `behavior` | o que está valendo, em signals, para as telas e o corpo lerem |

O corpo (`ConciergePresenca`) passa a receber o comportamento pronto e só desenha. A escolha do componente de cada forma
sai do `@switch` e vira uma tabela `Record<Shape, componente>`.

### Fim do sorteio

Hoje um estado com mais de uma forma ou movimento sorteia entre eles, e troca a cada 12 s. Com o comportamento explícito,
o que se pede é o que aparece. A variedade passa a ser de quem chama (e, depois, do raciocínio). **Isso muda o que se vê
nos estados que revezavam.**

## 5. A trava e a fila

Um BehaviorState pode chegar **travado**: enquanto dura, nenhum pedido o interrompe.

```ts
type Lock = { readonly until: 'motion-end' } | { readonly until: Observable<unknown> };
```

- `motion-end`: destrava quando o movimento termina. Só aceito com movimento que termina (`Infinity`); com um que repete
  para sempre, não compila.
- Um fluxo: destrava quando ele emitir (por exemplo, quando a resposta chega).
- Com "reduzir movimento", não há animação para esperar: destrava na hora.

### Pedidos que chegam durante a trava

Cada pedido vem com o **dono**: quem chamou (a tela ou a facade dela). O motor guarda de cada dono só o pedido mais novo.

- O dono foi destruído (a pessoa saiu da tela): os pedidos dele saem da fila.
- Ao destravar, vale o pedido válido mais novo. Os outros já não descrevem o momento e são descartados.

Isso substitui os tempos fixos de hoje no relato (`CROSSING_MS`, `REACTION_MS`): o infinito vira um BehaviorState travado
até o desenho acabar.

## 6. Lab

Na tela `/lab/concierge`, sem login por enquanto.

### Legenda

Tabela com todos os compartilháveis do seed: nome, descrição, estado, forma, movimento, cenário e onde são usados. Tocar
numa linha mostra o Conci assim.

### Montar um comportamento

Escolhe estado, forma, movimento e cenário, e o Conci muda na hora. O lab não grava arquivo: com nome e descrição, ele
gera a entrada pronta para colar no seed e entrar por PR. O rascunho fica no navegador (`localStorage`) até lá.

### Em uso

Um compartilhável que alguma tela usa fica **marcado como em uso**: o lab não oferece editar nem apagar, e mostra onde é
usado. Para saber onde, um script lista as referências a `BEHAVIORS.*` no código antes do build e gera um índice que o
lab lê.

## 7. Ordem dos PRs

1. **Domínio e motor:** nomes, `ConciBehavior`, `BehaviorState`, factories, seed com a detecção de repetidos,
   `change`, e as telas de hoje migradas para comportamentos explícitos. O que se vê só muda onde havia sorteio.
2. **Cenário:** `Scenario` no lugar do escurecer por estado e do `ownNight`.
3. **Trava e fila:** e o infinito do relato sem tempos fixos.
4. **Lab:** legenda, montagem e "em uso".

Cada PR atualiza `docs/conci.md`, e a nota do Conci no hub de conhecimento.

## Em aberto

- **O que a API manda:** só o estado (o app escolhe o comportamento) ou o nome de um comportamento registrado. A
  recomendação é começar pelo estado e aceitar o nome quando o raciocínio existir.
- **Os comportamentos iniciais:** os pares de hoje viram compartilháveis com nome, ou cada tela escolhe de novo.
- **Nomes do código:** este plano usa `ConciBehavior`, como combinado; o resto do código chama o contexto de
  `concierge`.
