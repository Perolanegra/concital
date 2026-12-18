# Conci: a entidade do Concital

O concierge do Concital se chama **Conci**. Ele não é uma função do app nem uma tela: é quem conduz o app. Toda decisão de
produto, de tela ou de dados parte daqui.

## Quem é

- **Um só.** É a mesma entidade em todas as telas, com a mesma voz e o mesmo corpo.
- **Conhece o app inteiro.** Sabe o que há no catálogo, o que a comunidade contou, o que cada tela faz e em qual a pessoa
  está.
- **Está ali para ajudar, sempre.** Ajuda a escolher onde comer e também a usar o app: achar, entender, contar como foi.

## Onde aparece

- **Em todas as telas.** Onde ele conduz, aparece inteiro: a bola, ou a forma do que está fazendo
  ([ConciergePresenca](design-system/components/ConciergePresenca/README.md)).
- **Nas telas de visualização,** em que o conteúdo é o centro, um ícone o representa: as linhas de voz
  ([ConciIcone](design-system/components/ConciIcone/README.md)), sempre no mesmo canto. Ao tocar, ele aparece, já sabendo o
  que a pessoa está vendo, e oferece os caminhos dali.

## Os limites

Saber tudo do app não é saber tudo, nem poder tudo:

- **Nada inventado.** Ele só afirma o que está no app. O que o app não tem, ele diz que não tem.
- **Escolhe, mas não prende.** Dá para buscar, explorar e contar como foi sem falar com ele.

## Ao criar ou mudar uma tela

1. Como o Conci está nela: conduzindo, ou representado pelo ícone?
2. No que ele ajuda a pessoa ali?
3. O que ele precisa saber dessa tela, e de onde vem esse dado?

Uma funcionalidade só está completa quando o Conci sabe que ela existe. **No app, isso é conferido:** toda rota diz em
`data.conci` como ele está nela (`screen(...)` em `layout/shell.routes.ts`), e um teste falha se faltar.

O que ele diz em cada tela, em `app/src/app/concierge/`:

- **as frases e os caminhos** são dados, em `domain/guide.seed.ts`: para mudar um texto, é só ali;
- **o assunto de cada tela** (qual guia, com que fatos) é uma linha em `application/guide-topics.ts`;
- **`Guide.create`** junta os dois. A frase ou o caminho sem o seu fato não aparece: ele só diz o que sabe.

## O estado dele

Um só para o app inteiro, na `ConciergeFacade`. Quem muda é o que está acontecendo, nunca um relógio. As chaves são o
contrato com a API, que vai mandar uma a cada passo do raciocínio:

| Chave | Ele está | Hoje, no app |
|---|---|---|
| `resting` | em repouso | nada acontecendo |
| `listening` | ouvindo | a pessoa escreve na busca ou no relato (menos na primeira pergunta, em que ele segue como o sol) |
| `understanding` | entendendo o pedido | espera o raciocínio |
| `searching` | procurando | o catálogo está vindo, ou o relato está sendo publicado |
| `deciding` | escolhendo | espera o raciocínio |
| `answering` | respondendo | o painel do ícone, e o relato publicado |
| `doubting` | em dúvida, perguntando | o relato parece com um lugar ou prato que já existe |
| `disagreeing` | discordando | espera o raciocínio |
| `empty` | sem achar nada | a busca sem resultado, ou o catálogo que não veio |

Uma tela pede, ao entrar, o estado e o comportamento inteiro dele: a forma (sol, fogo, universo...), o movimento (deriva,
cometa, salto...) e o cenário (dia, entardecer, noite). Usa `change(behaviorState, dono)` ou `follow(fluxo, dono)`, e vale
quem falou por último. O dono (`screenOwner`) diz quem pediu e vale enquanto a tela vive. Um BehaviorState pode vir
travado (`lock`): até o movimento acabar, como o infinito do relato, ou até um fluxo emitir. Enquanto isso, os pedidos
esperam numa fila, um por dono, e ao soltar vale o mais novo cujo dono ainda vale. Quem mostra o motor liga o `(ended)` do
corpo ao `motionEnded`. Nada é combinado de antemão: o que se pede é o que aparece. O que mais de uma tela usa mora em
`domain/behaviors.seed.ts`, com nome e descrição. Quando a API mandar os passos, ela manda só a chave do estado, e o app
escolhe o comportamento; uma chave que o app não conhece não muda nada. O lab (`/lab/concierge`) mostra os compartilháveis,
monta um novo e gera a entrada do seed; `npm run behaviors` atualiza o índice de onde cada um é usado. Veja o
[plano do comportamento](plano-comportamento-do-conci.md) e
[ConciergePresenca](design-system/components/ConciergePresenca/README.md).

## Em aberto

- O raciocínio: como entende o pedido, quando pergunta de volta e quando discorda.
- **Como a API manda os passos** (um fluxo aberto, como SSE, ou outra forma) e o que vem junto do estado.
- **Como o pedido entra:** texto primeiro ou voz, e onde a fala vira texto.
- O que ele pode fazer pela pessoa (salvar, abrir uma tela) e o que só sugere.
- O que ele lembra de cada pessoa.

## O nome no código

Na conversa, nos textos do app e na documentação nova, é **Conci**. No código, o contexto e os componentes seguem como
`concierge`, que é o papel dele.
