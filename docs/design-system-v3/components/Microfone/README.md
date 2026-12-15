# Microfone

O jeito principal de falar com o concierge. Um círculo de 80 px (`size-acao`) em `destaque`, com o ícone em `on-destaque` e a frase "Me pergunte qualquer coisa" embaixo, em `ink-muted` (`hint`).

**Sem contorno e sem relevo.** O círculo é cheio e a separação vem da sombra `shadow-acao`, da cor dele.

**Ele pulsa.** Duas ondas em `pulse-destaque` saem do círculo, crescem até 1,5 vez e somem (2,8 s, uma a cada 1,4 s). As ondas passam por trás do texto da tela: nunca cobrem um relato. Com "reduzir movimento" ligado, ficam paradas.

**Posição.** Centralizado, entre a bola e o menu, sobre a parte mais quente do degradê. Na tela inicial fica a 24 px do relato quando os dados do prato estão do lado de fora da bola.

**No toque,** o círculo cresce um pouco (4%, 160 ms).
