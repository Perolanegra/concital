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
`data.conci` como ele está nela (`screen(...)` em `layout/shell.routes.ts`), e um teste falha se faltar. O que ele diz em
cada tela mora em `features/conci/conci-guide.ts`.

## Em aberto

- O raciocínio: como entende o pedido, quando pergunta de volta e quando discorda.
- O que ele pode fazer pela pessoa (salvar, abrir uma tela) e o que só sugere.
- O que ele lembra de cada pessoa.

## O nome no código

Na conversa, nos textos do app e na documentação nova, é **Conci**. No código, o contexto e os componentes seguem como
`concierge`, que é o papel dele.
