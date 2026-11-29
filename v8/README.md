# Sam Studio v8 — diretor vertical 3D

Estúdio do canal **Sam vs Your Body** (@SamVsYourBody): um roteiro JSON (falas + o que aparece na tela, preso a palavras da fala) vira um vídeo **9:16 de 61–90 s** pronto para TikTok, Reels e Shorts.

**Abrir o estúdio:** https://wemmersonferreira925-cpu.github.io/estudio-sam/v8/

## O que mudou do v7 para o v8
- **Vertical de verdade.**
  - O quadro 9:16 inteiro é 3D, não um recorte de 16:9.
  - O Sam fica **dentro** do cenário, com luz, sombra e profundidade.
  - Uma câmera retrato escolhe o plano: geral, médio, perto, rosto, de baixo, lateral, alto, no telão ou no objeto.
- **Diretor automático.**
  - Troca de plano a cada 2–3,5 s, no fim das frases.
  - Abaixa o Sam quando entra um cartão, para o rosto nunca ficar embaixo do texto.
  - Leva a câmera ao telão quando ele muda e faz close nas caras sarcásticas.
  - Escolhe o cenário pelo assunto e coloca objetos pelas palavras-chave.
- **Interação.**
  - O Sam segura, mostra e bebe objetos 3D (café, copo d'água, celular…).
  - Aponta e olha para o telão e para os objetos que aparecem (coração batendo, cérebro, moléculas, relógio…).
- **Cenários novos:** cérebro, quarto (noite) e cozinha (manhã), além do estúdio e da artéria refeitos para o vertical.
- **Telão.**
  - A etiqueta de tempo vira relógio ("MINUTE 15", "4 PM", "AT NIGHT").
  - Mostra número com fonte, texto, ícone, gráfico ou mídia do Grok Imagine/Flow.
  - Fora do estúdio, aparece como holograma.
- **Transição "mergulho":** a câmera entra na cabeça (cérebro) ou no peito (artéria) do Sam, com flash.
- **Tela limpa.**
  - Cartões e placas quebram a linha e nunca saem cortados.
  - Legenda grande no estilo Shorts, com a palavra falada em amarelo.
  - Carimbo com fundo para ler em qualquer cenário.
- **Compatível:** roteiros do v7 abrem sem mudar nada e ficam dinâmicos sozinhos.

## Arquivos
- `index.html` + `sam3d.bundle.js` — o estúdio (os dois ficam na mesma pasta).
- `grok.html` / `grok-exemplo.html` — carregador para a prévia do Grok (o Grok troca só o trecho `/*ROTEIRO*/…/*FIM*/`).
- `MUSE-PROMPT-v8.txt` — o prompt completo para a Muse montar o episódio.
- `grok/` — `GROK-INSTRUCOES-v8.txt`, `FORMATO-ROTEIRO-v8.md`, `exemplo-roteiro-v8.json` (episódio do café, 72 s) e a ficha do Sam.
- `codigo/` — fontes (Three.js r187 + motor 2D) e o script de render headless.

## Montar a partir das fontes
```
npm install three@0.187 mediabunny @mediabunny/aac-encoder esbuild
npx esbuild codigo/entry8.js --bundle --format=iife --minify --target=es2020 --outfile=sam3d.bundle.js
python3 codigo/build_v8.py
```
As versões v5, v6 e v7 continuam nas pastas delas, sem mudança.
