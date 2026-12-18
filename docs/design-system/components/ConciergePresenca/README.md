# ConciergePresenca

O corpo do concierge, desenhado como o comportamento pede: a forma, o movimento e o cenário. Para ver vivo:
`/lab/concierge` no app.

**Quem escolhe é quem chama.** A tela pede um `BehaviorState` ao motor (`ConciergeFacade.change` ou `follow`), com o estado
e o comportamento inteiro, e o corpo mostra exatamente isso. Não há tabela que combine estado com forma, nem sorteio: o
que se pede é o que aparece. O motor, os nomes e as regras estão no
[plano do comportamento](../../../plano-comportamento-do-conci.md).

| Forma (`Shape`) | O que é | Cenário |
| --- | --- | --- |
| `Sun` | o sol | qualquer |
| `Sun2d` | anel de fogo | qualquer |
| `Universe` | universo | só escuro |
| `Neutrons` | nêutrons | só escuro |
| `BlackHole` | buraco negro | só escuro |
| `PixelSunConfused` | solzinho confuso | só escuro |
| `PixelSunSad` | solzinho triste | qualquer |

**Para acrescentar uma forma,** crie o componente em `formas/` e dê a ela uma linha em `SHAPES` (`shapes.ts`) e outra em
`SHAPE_RULES` (`concierge/domain/shape.ts`); sem as duas, não compila. Os movimentos estão em
[ConciergeMovimento](../ConciergeMovimento/README.md).

**Reaproveitar:** o comportamento que mais de uma tela usa mora em `concierge/domain/behaviors.seed.ts`, com nome e
descrição. Importe de lá em vez de montar outro igual.

**O movimento `Still`** deixa ele parado, como quando há palavras em cima dele.

**O sol é a passagem:** a forma se recolhe até uma faísca do sol, e a próxima nasce dela. O brilho em volta (`bola-halo`)
cresce com a intensidade do raciocínio e chega ao máximo em "decidindo".

**O cenário** vale onde alguém marca `data-scenario`; as cores ficam em `theme/scenario.scss`, nas variáveis
`--scenario-*`. **A noite** (`app-noite`) cobre o fundo, atrás do conteúdo, o quanto o cenário em volta pede: `Day` nada,
`Dusk` 82%, `Night` 96%. No meio do caminho nenhum texto teria contraste. No escuro, os textos usam `--scenario-text` e
`--scenario-text-muted`, que viram `on-ink` e `on-ink-muted`.

**Onde a tela não anoitece,** use `ownScenario`: o corpo marca o cenário do comportamento em volta de si e, no escuro, traz
um pedaço de noite, com a borda esfumada, que passa 14% da bola para cada lado. Deixe essa folga até o texto.

**O desenho não fala:** ele é `aria-hidden`. A tela escreve o que está acontecendo, num elemento com `role="status"`.

**Reduzir movimento:** as formas e o corpo ficam parados, e a troca é na hora.

**Origem:** quatro formas foram adaptadas de elementos da uiverse.io, com o crédito em cada componente: anel de fogo
(YarikZhukovDesigner), universo (BlackisPlay), nêutrons (r0n-dev) e buraco negro (necatimertmetin). No app elas animam só
`transform` e `opacity` e acompanham o tamanho da bola; as luzes do buraco negro andam mais devagar do que no original. O
solzinho é desenho nosso, e só o pulinho vem de um loader de lá (moraxh).
