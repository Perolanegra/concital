# Plano: o comportamento do Conci

Hoje cada estado do Conci vem com forma e movimento combinados numa tabela (`STATES`), e a tela só diz o estado. Este
plano troca isso por um motor em que **quem chama diz o que quer**: o estado, a forma, o movimento e o cenário. Nada fica
combinado de antemão e nada é regra de rota. O que se repete vira um comportamento registrado, com nome, para ser
reaproveitado. É a base para o raciocínio do Conci (Fase 4) escolher qualquer combinação.

## Vocabulário

| Termo | O que é | Exemplo |
|---|---|---|
| **Estado** (`ConciState`) | o que ele está fazendo | ouvindo, procurando |
| **Forma** (`Shape`) | o corpo, a animação | `Sun2d`, o anel de fogo |
| **Movimento** (`Motion`) | como ele se desloca | `Comet`, num oito |
| **Cenário** (`Scenario`) | o ambiente da tela em volta dele | `Night`: a tela escurece e o texto clareia |
| **Comportamento** (`ConciBehavior`) | forma, movimento e cenário juntos | `{ shape: Sun2d, motion: Spring, scenario: Day }` |
| **BehaviorState** | um estado com o seu comportamento, se é compartilhável e se trava | ouvindo, com o comportamento acima |
| **Dono** | quem pediu a troca, e até quando o pedido vale | a tela do relato, na pergunta 2 |
| **Motor** | quem recebe os pedidos e muda o Conci | a `ConciergeFacade` |

## 1. Nomes amigáveis e as tabelas por trás deles

Nenhuma chamada usa texto solto. Cada lista é uma constante, e o tipo sai dela:

```ts
export const Shape = { Sun: 'sun', Sun2d: 'sun2d' /* … */ } as const;
export type Shape = (typeof Shape)[keyof typeof Shape];
```

`as const` no lugar de `enum`: lê igual (`Shape.Sun2d`), e o valor é o próprio texto, que é o que a API e o lab trocam.
Os nomes descrevem **o visual, não o sentimento**, porque qualquer estado pode usar qualquer forma ou movimento.

Atrás de cada nome há **uma tabela tipada** (`Record<Nome, …>`) que liga o nome à implementação. Um nome novo não compila
até ganhar a sua linha; é assim que se acrescenta uma forma, um movimento ou um cenário: o arquivo dele e uma linha.

### Formas: `SHAPES: Record<Shape, ShapeKind>`

Cada linha tem o rótulo, o componente que desenha, os cenários em que a forma aparece e se ela comporta texto em cima.

| Nome | O que é | Hoje | Cenários | Texto em cima |
|---|---|---|---|---|
| `Sun` | a bola de sol de sempre | `sun` (`BolaFundo`) | todos | sim |
| `Sun2d` | o anel de fogo | `fire` | todos | sim |
| `Universe` | o universo alinhando | `universe` | `Dusk`, `Night` | não |
| `Neutrons` | os nêutrons girando | `neutrons` | `Dusk`, `Night` | não |
| `BlackHole` | o buraco negro | `black-hole` | `Dusk`, `Night` | não |
| `PixelSunConfused` | o solzinho de pixel, confuso | `confused` | `Dusk`, `Night` | não |
| `PixelSunSad` | o solzinho de pixel, triste | `sad` | todos | não |

O corpo escolhe o componente por essa tabela (`NgComponentOutlet`), e o `@switch` de hoje sai.

### Movimentos: `MOTIONS: Record<Motion, MotionKind>`

Cada linha tem o rótulo, a factory da física (como hoje) e se o movimento termina sozinho, com a duração.

| Nome | O que é | Hoje | Termina? |
|---|---|---|---|
| `Still` | parado | `null` | não |
| `Drift` | flutua devagar, sem destino | `drift` | não |
| `Spring` | vai de pronto a cada ponto, passa e volta | `spring` | não |
| `Comet` | varre o espaço num oito | `comet` | não |
| `Spiral` | dá a volta em torno de uma ideia | `spiral` | não |
| `Hop` | pulinhos, achatando ao cair | `hop` | não |
| `Leap` | junta energia e salta de uma vez | `leap` | não |
| `Roll` | rola de um lado para o outro | `roll` | não |
| `Leaf` | cai balançando e sobe devagar | `leaf` | não |
| `Teleport` | se desfaz e se refaz em outro lugar | `teleport` | não |
| `ShootingStar` | cruza o céu numa curva | `shooting-star` | não |
| `Infinity` | desenha o infinito em pé, gira e cresce de volta | `crossing` | sim |

Os que terminam formam o tipo `FiniteMotion`, usado pela trava (seção 6). O movimento passa a avisar quando acaba (um
`Observable` de fim), em vez de a tela esperar um tempo fixo.

### Cenários: `SCENARIOS: Record<Scenario, ScenarioKind>`

| Nome | Ambiente |
|---|---|
| `Day` | tela clara, texto café |
| `Dusk` | a tela escurece (0,82), texto claro |
| `Night` | noite funda (0,96), texto claro |

Os valores ficam em 0 ou a partir de 0,82 porque, no meio do caminho, nenhum texto teria contraste.

### Estados: `ConciState`

Os nove de hoje, com os mesmos valores, que são o contrato com a API: `Resting`, `Listening`, `Understanding`,
`Searching`, `Deciding`, `Answering`, `Doubting`, `Disagreeing` e `Empty`. O brilho em volta da forma (o quanto ele
está raciocinando) continua sendo do estado. Um estado novo é uma linha na lista e outra na tabela do brilho.

## 2. Domínio

```ts
interface ConciBehavior {
  readonly shape: Shape;
  readonly motion: Motion;
  readonly scenario: Scenario;
}

interface BehaviorStateBase {
  readonly state: ConciState;
  readonly behavior: ConciBehavior;
  readonly lock?: Lock;
}

type BehaviorState =
  | (BehaviorStateBase & { readonly isShareable: false })
  | (BehaviorStateBase & { readonly isShareable: true; readonly name: BehaviorName; readonly description: string });
```

- **Compartilhável exige nome e descrição.** É uma união: sem eles, não compila.
- **Tudo nasce por factory** (`ConciBehavior.create`, `BehaviorState.create`), que devolve objeto imutável e recusa o que
  não funciona: uma forma fora dos cenários dela (o universo de dia) ou uma trava `motion-end` com movimento que não
  termina. O tipo já barra o segundo caso; a factory barra o que o tipo não alcança.
- **Identidade:** dois BehaviorStates com o mesmo estado, forma, movimento e cenário são o mesmo. A chave é
  `estado.forma.movimento.cenário`, com tipo próprio (`BehaviorKey`). A trava não entra na identidade: é como ele se
  comporta, não quem ele é.

## 3. Os compartilháveis: o seed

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

`defineBehaviors` passa cada entrada pela factory e devolve o objeto com os tipos preservados, para o editor completar
`BEHAVIORS.` com os nomes que existem.

### Repetição detectada antes do PR

| Repetição | Quando é pega | Como |
|---|---|---|
| nome repetido | ao digitar | o nome é a chave do objeto, e o TypeScript recusa chave repetida |
| combinação repetida no seed | ao salvar, no servidor de desenvolvimento, e em qualquer teste | `defineBehaviors` monta um `Map` pela identidade e para na hora, dizendo os dois nomes |
| combinação nova no lab que já existe | ao montar | o lab mostra o nome do que existe, em vez de gerar outra entrada |

A CI só repete o que já foi conferido antes.

## 4. Notar a recorrência

Um BehaviorState não compartilhável é livre: a tela cria na hora. Mas quando a mesma combinação aparece em mais de um
lugar, ela deveria virar compartilhável. Isso é notado de três formas:

- **No código, antes do build:** um script lê o código, acha os BehaviorStates criados na hora e agrupa pela identidade.
  Combinação que aparece em dois arquivos ou mais vira **candidata a compartilhar**, com a lista de onde aparece.
- **Ao usar o app, no desenvolvimento:** o motor guarda, por identidade, quem pediu cada combinação não compartilhada. Na
  segunda origem diferente, avisa no console. Em produção isso não roda.
- **Igual a um registrado:** uma combinação criada na hora que já existe no seed gera aviso, com o nome a usar.

O mesmo script gera o índice de uso da seção 8. Os candidatos aparecem no lab.

**Como ficou no PR 4:**
- O script é `npm run behaviors` (`app/scripts/behavior-usage.mjs`). Ele grava
  `features/lab-concierge/behavior-usage.generated.ts`, com nomes tipados, e um teste de `npm run test:scripts` falha se
  o arquivo gravado não bate com o código: quem cria ou usa um comportamento roda o script no mesmo PR.
- O script lê só as criações com nomes literais. O que uma função monta (o `still` do relato, o `sample` do lab) só existe
  ao rodar, e quem pega esses é o aviso do motor.
- O script não compara com o seed: grava o que achou, e o lab tira os candidatos e os gêmeos com a mesma factory do app.
- O motor avisa no console só em desenvolvimento (`isDevMode`), uma vez por combinação.

## 5. O motor

A `ConciergeFacade` continua sendo uma só, para o app inteiro:

| Chamada | Faz |
|---|---|
| `change(behaviorState, owner)` | pede a troca do Conci |
| `follow(fluxo, owner)` | acompanha uma sequência de BehaviorStates, como o raciocínio vindo da API |
| `current` | o BehaviorState que está valendo, em signal |
| `state`, `behavior`, `scenario` | partes do atual, em signals, para as telas e o corpo lerem |

Cada tela recebe o dono pronto (seção 6), então a chamada no dia a dia é curta.

O corpo (`ConciergePresenca`) recebe o comportamento e só desenha: forma pela tabela `SHAPES`, movimento pela `MOTIONS`.
Ele deixa de conhecer estados.

### Fim do sorteio

Hoje um estado com mais de uma forma ou movimento sorteia entre eles e troca a cada 12 s (`Picker`, `SWAP_MS`). Com o
comportamento explícito, o que se pede é o que aparece, e o sorteio sai. A variedade passa a ser de quem chama e, depois,
do raciocínio. **Isso muda o que se vê nos estados que revezavam.**

### O que vem de fora

A API ainda não manda passos. Quando mandar, um valor desconhecido (de uma versão mais nova da API) não muda nada: ele
segue no que estava, como hoje.

## 6. A trava e a fila

### A trava

```ts
type Lock = { readonly until: 'motion-end' } | { readonly until: Observable<unknown> };
```

- `motion-end`: destrava quando o movimento termina. Só com `FiniteMotion`.
- Um fluxo: destrava quando ele emitir (por exemplo, quando a resposta chega).
- Com "reduzir movimento", não há animação para esperar: destrava na hora.
- Uma trava nunca prende para sempre: se o movimento não avisar o fim por um erro, um limite de segurança (o dobro da
  duração dele) solta.

### O dono e a validade do pedido

Todo pedido vem com o **dono**: quem pediu e até quando o pedido faz sentido.

```ts
interface Owner {
  readonly id: string; // quem pediu: a tela ou a facade dela
  readonly alive: Observable<boolean>; // o pedido ainda faz sentido?
}
```

- **Por padrão, o dono vive enquanto a tela vive.** A facade da tela cria o dono com `DestroyRef`, e a pessoa ter saído
  da tela invalida os pedidos dela.
- **A tela pode estreitar a validade** pela jornada: no relato, o pedido feito na pergunta 2 deixa de valer quando a
  pessoa vai para a 3, mesmo sem sair da tela. A facade do relato passa um `alive` que acompanha a pergunta.

### A fila

Enquanto há trava, os pedidos esperam numa fila:

1. De cada dono fica só o pedido mais novo: um pedido novo do mesmo dono substitui o anterior.
2. Pedido cujo dono deixou de valer sai da fila na hora.
3. Ao destravar, vale o pedido válido mais novo. Os outros já não descrevem o momento e são descartados.
4. Sem trava, o pedido vale na hora, como hoje.

### O relato com a trava

O infinito vira um BehaviorState travado até o desenho acabar (`Infinity` com `motion-end`). O motor avisa quando ele solta
(`released`), e só então o relato reage e passa à pergunta seguinte. O tempo fixo `CROSSING_MS` saiu.

**Como ficou no PR 3:**
- `REACTION_MS` ficou: é o tempo de a pessoa ler a reação, não de uma animação.
- O texto da pergunta é do relato, não do motor: ele espera o `released` do infinito em vez de entrar na fila.
- O relato não estreita a validade pela pergunta: ele pede por um fluxo só, com um dono só, e o pedido novo dele já
  substitui o antigo na fila. O dono de cada tela vale enquanto a tela vive (`screenOwner`).
- O corpo avisa o fim do movimento pelo `(ended)`, e a tela o liga ao `motionEnded` do motor. O limite de segurança é o
  dobro de `FINITE_SECONDS`; a trava por um fluxo não tem limite.

## 7. O cenário

O cenário é **o estado do ambiente**: o motor diz qual está valendo, e cada parte da tela se ajusta a ele, sem saber qual
estado ou forma causou isso.

### Como a tela fica sabendo

- Quem mostra o Conci marca o cenário num atributo (`data-scenario="night"`) no elemento onde ele vale: a página inteira
  (hoje, o lab) ou só o lugar do Conci (veja abaixo). Fora de qualquer marca, vale o dia.
- `theme/scenario.scss` liga cada cenário às variáveis CSS (`--scenario-veil`, `--scenario-sky`, `--scenario-text`,
  `--scenario-text-muted`, `--scenario-glass`, `--scenario-glow`, `--scenario-line`). Qualquer elemento dentro da marca
  usa essas variáveis e muda pelo CSS, sem ser avisado de nada.
- Quem precisa saber em código lê o cenário do comportamento (`conci.behavior().scenario`).
- **Por que não no shell:** nenhuma tela do app escurece inteira hoje; o Conci aparece num cartão ou no painel. Se o shell
  marcasse o cenário do motor, o texto de toda tela ficaria claro sobre fundo claro enquanto o painel procura. Quando uma
  tela do app escurecer inteira, ela marca o próprio host, como o lab.

### O que cada cenário controla

| Parte | `Day` | `Dusk` | `Night` |
|---|---|---|---|
| véu escuro sobre a tela | nenhum | 0,82 | 0,96 |
| texto e texto secundário | `ink`, `ink-muted` | `on-ink`, `on-ink-muted` | `on-ink`, `on-ink-muted` |
| céu atrás da forma, quando a tela não escurece | não | sim | sim |
| vidro dos botões | `glass` | `on-ink` a 14% | `on-ink` a 14% |
| linhas curvas do fundo | visíveis | por decidir | por decidir |
| brilho do Conci | da cor do sol | por decidir | por decidir |

O PR 2 criou as variáveis das linhas e do brilho com o valor de hoje nos três cenários: decidir as cores muda só
`theme/scenario.scss`. O véu saiu do TypeScript: o domínio guarda só se o cenário é escuro (`dark`), que a factory usa.
`Noite` ficou sem entrada e lê o véu do cenário em volta; `isNight` e `ownNight` saíram.

### Cenário de uma tela que não escurece

Algumas telas mostram o Conci pequeno, num cartão, sem escurecer a tela inteira. Nesse caso a tela usa `ownScenario` no
corpo do Conci: ele marca o cenário do comportamento em volta de si e, no escuro, traz um pedaço de noite atrás da forma.
O resto da tela segue `Day`. A tela decide isso, não o comportamento.

Mudança visível: o pedaço de noite vem do cenário, não mais da forma. O solzinho triste do `fallingLeaf` (`Dusk`) passou a
ter o dele.

## 8. Lab

Na tela `/lab/concierge`, para quem desenvolve, sem login por enquanto. O lab não grava arquivo: o seed muda por PR.

### Legenda (ler)

Tabela com todos os compartilháveis: nome, descrição, estado, forma, movimento, cenário, trava e onde são usados. Tocar
numa linha mostra o Conci assim. Filtros por estado, forma, movimento e cenário.

### Montar (criar)

Escolhe estado, forma, movimento, cenário e trava, e o Conci muda na hora. As escolhas impossíveis aparecem desligadas,
com o motivo (a factory é a mesma do app). Com nome e descrição, o lab gera a entrada pronta para colar no seed.

### Editar e apagar

- **Editar** abre o montador com a entrada, e gera a entrada nova, para substituir a antiga no seed.
- **Apagar** mostra o que tirar do seed.
- Um compartilhável **em uso** não oferece editar nem apagar: mostra onde é usado. Para mudar o visual de uma tela, cria-se
  outro e troca-se a tela para ele.
- Os rascunhos ficam no navegador (`localStorage`) até entrarem no seed.

### Candidatos a compartilhar

As combinações que o script da seção 4 achou em mais de um lugar, com onde aparecem. Daqui se abre o montador já
preenchido, faltando só nome e descrição.

### Brincar

Os botões de estados e conversas de hoje continuam, agora usando o motor: dá para ver a trava e a fila funcionando (por
exemplo, pedir outro comportamento no meio do infinito).

### Como ficou no PR 4

- A lógica fica na `LabFacade` e nas regras puras de `behavior-lab.ts`; a tela só apresenta. Os textos estão em
  `lab-concierge.seed.ts`.
- O Conci e o que ele diz ficam presos no alto da tela, à vista enquanto se monta lá embaixo.
- O montador trava só até o fim do movimento: a trava por um fluxo é de quem chama, e não cabe no seed.
- "Em uso" é usado em qualquer arquivo fora do seed e do lab.

## 9. As telas hoje e a migração

| Onde | O que pede hoje | Vira |
|---|---|---|
| tela inicial | procurando enquanto o catálogo carrega, repouso quando chega, sem achar se falhar | três BehaviorStates |
| busca | repouso, ouvindo ao digitar, procurando, sem achar | quatro |
| painel do ícone (`features/conci`) | o estado do guia de cada tela: respondendo, procurando, sem achar | os do guia (`guide.seed.ts` passa a ter BehaviorState) |
| relato | ouvindo ao escrever (menos na primeira pergunta, em que segue sol), procurando ao publicar, em dúvida, respondendo, e o infinito depois da primeira resposta | os do relato, o infinito travado |
| fala do Conci (`ConciergeFala`) | um movimento escolhido pela tela | o comportamento inteiro |
| lab | todos | seção 8 |

No primeiro PR, cada tela pede **exatamente o que aparece hoje**, sem sorteio: onde havia sorteio, fica a primeira
opção de cada estado.

### Os compartilháveis iniciais

Só vira compartilhável o que já se repete em mais de uma tela. São três:

| Nome | Estado | Forma | Movimento | Cenário | Onde |
|---|---|---|---|---|---|
| `calmDrift` | `Resting` | `Sun` | `Drift` | `Day` | tela inicial pronta, busca parada |
| `cometSearch` | `Searching` | `Neutrons` | `Comet` | `Night` | carregando na tela inicial e na busca, painel do ícone esperando |
| `fallingLeaf` | `Empty` | `PixelSunSad` | `Leaf` | `Dusk` | erro na tela inicial, busca sem resultado, painel sem o prato ou o lugar |

**Correção na implementação (PR 1):** a primeira versão desta tabela tinha cinco, e contava o relato entre os usuários.
Mas no relato o Conci fica parado (`Still`) o tempo todo, a não ser no infinito, e o movimento faz parte da identidade.
Assim, `happyHop` (respondendo, `Sun2d`, `Hop`) só aparece no painel do ícone e `attentiveEar` (ouvindo, `Sun2d`,
`Spring`) só na busca: nenhum dos dois se repete, e os dois ficam criados na hora, onde são usados.

Ficam fora do seed, criados na hora:

- **no relato,** todos parados: em repouso (`Sun`), ouvindo e respondendo (`Sun2d`), publicando (`Neutrons`, `Night`), em
  dúvida (`PixelSunConfused`, `Dusk`), e o infinito (`Sun`, `Infinity`);
- **respondendo no painel do ícone** e **ouvindo na busca**, como acima;
- **sem tela ainda:** entendendo, decidindo e discordando, que só aparecem no lab até o raciocínio existir.

As outras formas que entravam no sorteio (o universo no procurando, o sol e a estrela cadente no respondendo) continuam
disponíveis, e o lab as mostra.

## 10. Ordem dos PRs

| PR | Entrega | Pronto quando |
|---|---|---|
| 1. Domínio e motor | nomes e tabelas, `ConciBehavior`, `BehaviorState`, factories, seed com detecção de repetidos, `change`, telas migradas, corpo sem `@switch` | as telas mostram o mesmo de antes, sem sorteio; `STATES` e `Picker` saíram |
| 2. Cenário | `Scenario`, atributo e variáveis CSS onde o cenário vale, `Noite` sem entrada, fim do `isNight`/`ownNight` | as telas escurecem e clareiam como antes, pelo cenário |
| 3. Trava e fila | `Lock`, fim do movimento, dono do pedido, fila por dono, validade pela jornada, o relato sem tempos fixos | o infinito termina antes da pergunta seguinte, e pedidos de telas que saíram não aparecem |
| 4. Lab | legenda, montador, editar e apagar, em uso, candidatos, script de uso e recorrência | dá para montar, testar e gerar qualquer comportamento sem escrever código |

Cada PR atualiza `docs/conci.md` e a nota do Conci no hub de conhecimento.

## 11. Testes

- **Domínio, sem Angular:** factories recusam o inválido; identidade e repetição no seed; a fila (substitui por dono,
  descarta dono inválido, aplica o mais novo, destrava por fim de movimento, por fluxo, por "reduzir movimento" e pelo
  limite de segurança).
- **Tabelas:** toda forma, movimento e cenário tem linha (o tipo garante) e todo `FiniteMotion` avisa o fim.
- **Telas:** cada tela pede o BehaviorState esperado em cada momento; o relato não mostra a pergunta seguinte antes do fim
  do infinito.
- **Script:** acha uso, candidatos e repetidos num código de exemplo.
- Como sempre no Concital, os testes rodam na CI, e o visual se confere na prévia do PR.

## Decidido

- **O que a API manda:** só o estado; o app escolhe o comportamento. Aceitar o nome de um compartilhável fica para quando
  o raciocínio existir.
- **Os compartilháveis iniciais:** os três da seção 9 (eram cinco; veja a correção lá).
- **O dono do pedido** chega no PR 3, junto com a fila: antes dela, ele seria um parâmetro sem uso.
- **Nomes do código:** `ConciBehavior` e os demais tipos novos levam `Conci`, que é o nome da entidade que eles descrevem.
  O contexto segue `concierge`.

## Em aberto

- **O brilho e as linhas no escuro** (seção 7): as variáveis existem e hoje valem o mesmo do dia. Falta decidir as cores.
