# ConciergePresenca

O corpo do concierge, que muda com o que ele está fazendo. Para ver vivo: `/lab/concierge` no app.

| Estado | Formas | Movimento | Tela |
| --- | --- | --- | --- |
| Em repouso | o sol | deriva | dia |
| Ouvindo | anel de fogo | mola | dia |
| Entendendo | universo | espiral | noite (82%) |
| Procurando | nêutrons ou universo | cometa | noite (90%) |
| Decidindo | buraco negro ou nêutrons | salto | noite (96%) |
| Respondendo | anel de fogo ou o sol | saltitar ou estrela cadente | amanhece |
| Em dúvida | solzinho confuso | rolar | noite (82%) |
| Discordando | buraco negro | balança a cabeça, depois teleporte | noite (90%) |
| Não encontrei nada | solzinho triste | folha | noite (82%) |

**Para trocar** a forma ou o movimento de um estado, mude a linha dele na tabela `STATES` (`state-look.ts`). O que cada
movimento faz está em [ConciergeMovimento](../ConciergeMovimento/README.md).

**Quem muda o estado é o raciocínio,** nunca um relógio. A única coisa que o tempo faz é trocar a forma e o
movimento, quando o mesmo estado passa de 12 s.

**Nunca igual:** com mais de uma forma, ou mais de um movimento, o estado sorteia, sem repetir o último que usou.

**Com palavras em cima, ele fica parado** (`withWords`): no sol e no anel de fogo, que são as formas que levam texto. Nas
outras, ele se move. A tela pode pedir um movimento só dela (`wander`), quando as palavras não estão em cima dele.

**O sol é a passagem:** a forma se recolhe até uma faísca do sol, e a próxima nasce dela. O brilho em volta (`bola-halo`)
cresce com a intensidade do raciocínio e chega ao máximo em "decidindo".

**A noite** (`noite`) cobre o fundo, atrás do conteúdo. Ou é dia, ou é pelo menos 82%: no meio do caminho nenhum texto teria
contraste. De noite, os textos usam `on-ink` e `on-ink-muted`.

**Onde a tela não anoitece,** use `ownNight`: as formas de luz clara (universo, nêutrons, buraco negro e solzinho confuso)
trazem um pedaço de noite, com a borda esfumada, que passa 14% da bola para cada lado. Deixe essa folga até o texto.

**O desenho não fala:** ele é `aria-hidden`. A tela escreve o que está acontecendo, num elemento com `role="status"`.

**Reduzir movimento:** as formas e o corpo ficam parados, a troca é na hora e o estado não troca de forma sozinho.

**Origem:** quatro formas foram adaptadas de elementos da uiverse.io, com o crédito em cada componente: anel de fogo
(YarikZhukovDesigner), universo (BlackisPlay), nêutrons (r0n-dev) e buraco negro (necatimertmetin). No app elas animam só
`transform` e `opacity` e acompanham o tamanho da bola; as luzes do buraco negro andam mais devagar do que no original. O
solzinho é desenho nosso, e só o pulinho vem de um loader de lá (moraxh).
