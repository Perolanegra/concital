# Lista de tarefas: os estados do Conci ao vivo

Parado em 2026-12-16, a pedido do Igor, para retomar depois. Branch `feat/conci-live-states`, que sai da `main` em
`5367de7` (PR #23). Quem é o Conci: `conci.md`.

## A ideia (do Igor)

O estado do Conci fica num lugar só. O app chama o próximo estado conforme o raciocínio das respostas dele, que virá da
API, e o corpo dele acompanha sozinho.

## Onde parou

**O código está escrito, mas nunca foi testado:** a execução foi interrompida antes do primeiro teste. Não se sabe se
compila. Não foi visto no navegador, não há PR e, ao escrever esta nota, as mudanças em `app/` não estavam commitadas.

| Parte | Onde (`app/src/app/`) | O que faz |
|---|---|---|
| As chaves | `concierge/domain/concierge-state.ts` | Os nove estados e a conferência do que vem de fora |
| O estado, um só | `concierge/application/concierge.facade.ts` | `state` (signal), `next(estado)` e `follow(fluxo)`, em RxJS. Vale quem falou por último; passo desconhecido é ignorado; se o fluxo quebra, volta ao repouso |
| Registro | `concierge/concierge.providers.ts`, `layout/shell.routes.ts` | `provideConcierge()` na rota do shell |
| A aparência | `shared/ui/concierge-presenca/state-look.ts` | Era `concierge-state.ts`: formas, intensidade e noite de cada estado |
| Noite própria | `shared/ui/concierge-presenca/` | `ownNight`: a forma clara leva um pedaço de noite, onde a tela não anoitece |
| Início | `features/concierge/` | `searching` enquanto o catálogo carrega, `empty` se falhar |
| Busca | `features/busca/` | `listening` ao digitar, `empty` sem resultado |
| Novo relato | `features/relato/`, `shared/ui/concierge-fala/` | `listening` ao escrever, `searching` ao publicar, `doubting` se houver parecidos, `answering` ao confirmar |
| Painel do ícone | `features/conci/` | `searching`, `empty` ou `answering`, conforme o que ele tem a dizer da tela |
| Tela de testes | `features/lab-concierge/` | As conversas passam por `follow`, no papel da API |

**NgRx ficou de fora:** é um valor só, e o RxJS com signals já é o padrão das facades. Rever se o estado crescer (histórico
da conversa, sugestões).

## As chaves do contrato

`resting`, `listening`, `understanding`, `searching`, `deciding`, `answering`, `doubting`, `disagreeing`, `empty`.

A API manda uma delas a cada passo. Dependem do raciocínio, que ainda não existe: `understanding`, `deciding` e
`disagreeing`.

## Para terminar

- [ ] Rodar `npx ng test --watch=false` e `npx ng build` em `app/`, e corrigir o que aparecer.
- [ ] Escrever testes do que mudou na busca, no relato, no início e no painel.
- [ ] Ver no navegador:
  - [ ] **o texto dentro da bola no relato:** escuro sobre o anel de fogo; nas outras formas, some da vista e fica só para
    o leitor de tela;
  - [ ] a troca de forma ao tocar no campo e ao passar de pergunta, sem piscar;
  - [ ] a noite própria sobre o fundo claro;
  - [ ] a espera do catálogo numa conexão lenta (só aparece depois de 400 ms);
  - [ ] voltar de uma tela para outra: o estado é o da tela que está na frente;
  - [ ] "reduzir movimento" e a tela de 375 × 664.
- [ ] Documentar as chaves em `conci.md` e atualizar `proximos-passos.md` e os READMEs de ConciergePresenca e ConciergeFala.
- [ ] Commitar, abrir o PR e deixar o merge com o Igor.

## Decisões do Igor

- [ ] **O Conci pequeno no campo da busca.** O código põe ele no lugar da lupa enquanto a pessoa digita, mas a decisão de
  2026-12-15 (`todo-list.md`, item 1) foi a bola sumir por completo, sem ícone ao lado do campo. Manter ou tirar?
- [ ] **O raciocínio:** quando ele responde direto, quando pergunta de volta e quando discorda.
- [ ] **Como a API manda os passos** (um fluxo aberto, como SSE, ou outra forma) e o que vem junto do estado.
- [ ] **Como o pedido entra:** texto primeiro ou voz, e onde a fala vira texto.
- [ ] **As animações originais** (`design-system/assets/concierge/`, fora do Git): commitar ou não, e conferir a licença delas.
