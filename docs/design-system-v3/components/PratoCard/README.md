# PratoCard

**Não aparece mais na tela inicial,** onde a bola do concierge faz esse papel. Fica guardado para listas (Explorar, Salvos), ainda não desenhadas no tema novo.

Mostra uma sugestão do concierge: um prato, o lugar e o relato com mais estrelas. O card inteiro é o toque que abre o detalhe; não há botões dentro dele.

**Altura fixa (316 px).** Medida pela sugestão mais longa (com bom saber), para que nada na tela pule quando as sugestões trocam sozinhas. O conteúdo de cima fica no topo e o rodapé fica preso embaixo; o espaço que sobra aparece no meio, reservado para selos futuros.

**Ordem, de cima para baixo:** o motivo da escolha ("**Porque** …", em `destaque`), uma linha `line`, o bloco do prato (selo de carro-chefe com contorno `dende`, nome em `display` 28 px, lugar, bairro em `ink-muted`) com a miniatura da foto à direita (112 px, `radius-sm`), e o rodapé: o relato com mais estrelas, a linha "★ Relato com mais estrelas · autor" e, só quando houver, o bom saber.

**Bom saber:** texto em `aviso` com contorno `aviso-line`, sem fundo, só do tamanho do texto. Só para o que pode estragar a ida (pagamento, horário, fila).

**Troca automática:** as sugestões passam sozinhas a cada 5 s, entrando pela direita (24 px e opacidade, 320 ms). Sem indicador de etapas e sem botão "Próxima". Com "reduzir movimento" ligado, troca sem animação.

**Toque:** o fundo escurece um pouco (`soft`) em 160 ms e abre o detalhe.
