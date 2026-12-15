# Telas de referência (v3)

A tela inicial do concierge na direção nova: tema Milho com dendê, a bola do concierge, o microfone e o menu em
losango. Vem do protótipo "Concital – Tela do concierge".

| Arquivo | O que mostra |
|---|---|
| `tela-inicial.html` | O protótipo, com as animações. Abra no navegador (precisa de internet para as fontes). |
| `tela-inicial-frase.png` | A bola com a frase; os dados do prato do lado de fora. |
| `tela-inicial-dados-na-bola.png` | A bola 18% maior, com os dados do prato dentro; a linha curva de cima some junto. |
| `menu-novo-relato-em-foco.png` | O menu logo depois de abrir: véu, halo e o balão do "Novo relato". |
| `menu-aberto.png` | O menu aberto em repouso, uns 3 s depois. |
| `detalhe-do-prato.png`, `relatos.png` | O desenho antigo (v2) dessas duas telas: vale a estrutura, não as cores, até o novo chegar. |

As capturas têm 390 × 844.

## Como ler o protótipo

- **É referência, não código do app.** Os estilos estão soltos no arquivo, com cores e medidas escritas à mão. No
  app, tudo vem dos tokens (`../tokens.css`) e dos componentes (`../components/`).
- **O menu abre com `radio` + `label`** só para o protótipo rodar sem script. No app, o estado do menu (fechado,
  abrindo com foco, aberto) fica num signal.
- **O ciclo da bola dura 9 s** e roda sozinho: frase, dados entrando, dados saindo. No app, use `interval` do RxJS
  num signal, como o Concierge já faz com as sugestões.
- **Os textos são de exemplo** (Lambreta, Piauí, o relato do Igor). No app, vêm do catálogo.
- **O "mais" do menu não leva a lugar nenhum:** a tela de novo relato ainda não existe.
