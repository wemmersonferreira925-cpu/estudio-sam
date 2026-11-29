# Sam Studio v8 — formato do ROTEIRO (JSON)

O roteiro **não tem tempos**. Cada bloco traz a `fala` do Sam e o que acontece na tela, preso a uma **palavra** dessa fala. O estúdio calcula os tempos pela narração (alinhamento automático) ou, sem narração, estimando ≈2,6 palavras por segundo.

**Novidade do v8:** no 9:16 o quadro inteiro é 3D. O Sam fica **dentro** do cenário, com luz e sombra, e uma câmera vertical de verdade escolhe o plano. O **diretor automático** faz o que o roteiro não pediu:

- **Planos:** troca a cada 2–3,5 s, sempre no fim de uma frase.
- **Cartões:** abaixa o Sam quando entra um cartão, para o cartão ficar no alto e o rosto livre.
- **Telão:** leva a câmera ao telão quando o conteúdo dele muda.
- **Objetos e reações:** enquadra o Sam junto com o objeto que aparece e faz close nas caras sarcásticas.
- **Cenário:** troca de cenário pelo assunto da fala.
- **Objetos por palavra-chave:** "coffee" vira um café na mão do Sam, "brain" vira um cérebro flutuando.
- **Gestos:** muda os gestos a cada frase.

**O que o roteiro pede sempre vale**, e o diretor só completa. Roteiros do v7 continuam funcionando e ficam dinâmicos sozinhos.

## Topo do arquivo

```json
{
  "versao": "8",
  "titulo": "Your Morning Coffee Is Lying to You",
  "formato": "9x16",
  "estilo3d": "A",
  "sam_padrao": { "escala": 1.12, "figurino": "medico" },
  "blocos": [ ... ]
}
```

| campo | o que é |
|---|---|
| `versao` | `"8"` |
| `titulo` | título em inglês |
| `formato` | `"9x16"` (padrão do canal) |
| `estilo3d` | `"A"` (desenho 3D com contorno) |
| `sam_padrao` | pose e expressão iniciais do Sam (`pose`, `expressao`); `x`/`chao` só importam no 16:9 |
| `voz` | (opcional) nome do arquivo da narração |
| `musica` | (opcional) `{ "arquivo": "trilha.mp3", "volume": 0.12 }`. A música abaixa sozinha quando o Sam fala |
| `duracao_alvo` | (opcional) padrão no 9:16: `[61, 90]` segundos |
| `aviso_medico` | (opcional) `false` tira o aviso "not medical advice". Deixe ligado |
| `sfx_auto` | (opcional) `false` desliga os sons automáticos; `"transicoes"` deixa só os das trocas de cena |
| `diretor` | (opcional) `false` desliga o diretor automático de planos (só valem os planos pedidos) |
| `auto_cenas` / `auto_objetos` / `auto_gestos` / `auto_telao` | (opcional) `false` desliga cada automático |

## Um bloco

```json
{
  "fala": "That afternoon coffee? Half of it is still in you at nine at night.",
  "cena": { "cenario": "estudio" },
  "transicao": "whip",
  "tag": "4 PM",
  "plano": "medio",
  "sam": [
    { "segura": "cafe", "mostrar": true, "palavra": "coffee", "ate": "it" },
    { "expr": "cetico", "palavra": "coffee" }
  ],
  "objetos": [ { "nome": "relogio", "palavra": "nine", "onde": "lado" } ],
  "telao": { "tipo": "relogio", "txt": "9 PM", "palavra": "nine" },
  "tela": [ { "tipo": "carimbo", "txt": "STILL AWAKE", "palavra": "night", "cor": "laranja" } ]
}
```

| campo | o que é |
|---|---|
| `fala` | **obrigatório**. O que o Sam fala, em inglês, 1 a 3 frases |
| `cena` | começa uma cena nova neste bloco (veja Cenários). Sem nenhuma `cena` (ou com só a do 1º bloco), o diretor escolhe o cenário pelo assunto |
| `transicao` | `corte`, `whip` (chicote), `fade` ou `mergulho` (a câmera mergulha na cabeça, no peito ou no telão, com um flash, e sai na cena nova: perfeito para entrar no cérebro ou na artéria) |
| `tag` | etiqueta no canto: `"MINUTE 15"`, `"4 PM"`, `"AT NIGHT"`, `"DAY 3"`. **Vira relógio/tempo no telão** sozinha |
| `plano` | plano que abre o bloco (até ~3 s; depois o diretor segue). `{ "tipo": "rosto", "fixo": true }` segura o bloco inteiro |
| `camera` | só efeitos: `{ "tipo": "punch", "palavra": "…" }` (zoom de batida) ou `{ "tipo": "tremer", "palavra": "…" }`. (`geral/medio/perto/rosto` do v7 ainda funcionam como `plano`) |
| `sam` | mudanças do Sam (veja abaixo) |
| `objetos` | objetos 3D que aparecem (veja abaixo) |
| `telao` | o que o telão mostra (veja abaixo) |
| `acoes` | `susto`, `piscar`, `espiar`, `andar`, `sair`, `aponta`, `olha`, `bebe` |
| `tela` | cartões e gráficos por cima (veja abaixo) |
| `sfx` | sons extras `{ "som": "…", "palavra": "…", "vol": 0.6 }` |

**Palavras:** `palavra` marca quando começa; `ate` marca quando termina (vale a primeira vez que a palavra aparece **depois** do começo) ou `dur` em segundos. A palavra tem de estar na `fala` do mesmo bloco. Maiúscula ou minúscula não importa, e pode ser duas palavras (`"blood pressure"`). Com `"n": 2`, conta a 2ª vez que a palavra aparece.

## O Sam (`sam`)

Cada item muda algo a partir da sua `palavra` (sem palavra = começo do bloco):

| campo | o que faz |
|---|---|
| `pose` | pose do catálogo (`sarcasmo`, `bracos_cruzados`, `dar_de_ombros`, `explicar`…) |
| `expr` / `expressao` | expressão (`sarcastico`, `revirando`, `julgando`, `cetico`, `surpreso`…). Cara sarcástica ganha close no rosto sozinha |
| `segura` | **o Sam pega um objeto na mão** (`"cafe"`, `"celular"`, `"copo_agua"`…) até `ate`. `"mostrar": true` = levanta para mostrar; `"mao": "esq"` = mão esquerda |
| `bebe` | `true`: o Sam leva o copo à boca e bebe (precisa estar segurando um copo/caneca) |
| `aponta` | o Sam aponta: `"tela"` (o telão), `"camera"` (para quem assiste), o nome de um objeto que está na cena, ou uma âncora do cenário |
| `olha` | o Sam olha para `"tela"`, `"camera"` ou um objeto |
| `olhar`, `olharY` | olhar à mão (−1 esquerda … 1 direita) |
| `prancha` | `"hemacia"` (surfa numa hemácia; na artéria já é automático) |

## Objetos 3D (`objetos`)

```json
"objetos": [ { "nome": "coracao", "palavra": "heart", "onde": "lado", "dur": 3 } ]
```

| campo | o que é |
|---|---|
| `nome` | `cafe`, `copo_agua`, `celular`, `relogio`, `coracao` (bate), `cerebro` (pulsa), `pulmao` (respira), `maca`, `rosquinha`, `hamburguer`, `halter`, `garrafa`, `refri`, `energetico`, `acucar`, `sal`, `gota`, `virus`, `sol`, `lua`, `adenosina`, `cafeina` (moléculas), `dente`, `osso` |
| `onde` | `lado` (flutuando à direita do Sam), `lado_esq`, `frente` (grande, perto da câmera), `chao`, `alto` (em cima da cabeça), `mao` / `mao_esq` (na mão, igual a `segura`) |
| `palavra` / `ate` / `dur` | quando aparece e some (entra com um "pop") |
| `anima` | (opcional) `girar`, `flutuar`, `quicar`, `bater`, `pulsar`, `respirar`, `tremer`, `vibrar` |
| `escala` | (opcional) tamanho (1 = normal) |

Quando um objeto aparece ao lado, a câmera enquadra o Sam e o objeto juntos, e o Sam olha e aponta para ele sozinho.

## Telão (`telao`)

No estúdio é uma tela grande atrás do Sam. Nos outros cenários é um **holograma** que aparece quando há conteúdo. Quando o conteúdo muda, a câmera vai até ele.

| tipo | campos | exemplo |
|---|---|---|
| `relogio` | `txt` | `"MINUTE 15"` (anel que enche), `"4 PM"` (relógio de ponteiros), `"AT NIGHT"` (lua), `"MORNING"` (sol) |
| `numero` | `valor`, `de`, `prefixo`, `sufixo`, `rotulo`, `fonte`, `casas` | `{ "tipo": "numero", "valor": 5, "prefixo": "~", "sufixo": " HRS", "rotulo": "half-life of caffeine", "fonte": "FDA: 4–6 hours" }` |
| `texto` | `txt` (até 3 linhas com `\n`), `destaque` (nº da linha amarela) | `"MUTED,\nNOT OFF"` |
| `icone` | `icone`, `txt` | ícones: `cafe`, `cerebro`, `coracao`, `lua`, `sol`, `relogio`, `gota`, `celular`, `alerta`, `check`, `zzz`, `pulmao`, `molecula`, `maca`, `halter` |
| `grafico` | `valores` [números], `rotulos`, `txt` | barras subindo; a última fica vermelha |
| `midia` | `midia` (nome do arquivo) | clipe ou imagem do Grok Imagine/Flow |
| `ecg` | `bpm` | monitor cardíaco (padrão do estúdio) |

`"telao": "TEXTO CURTO"` (só uma string) é o mesmo que `{ "tipo": "texto", "txt": "TEXTO CURTO" }`.

## Cenários (`cena`)

| cenário | o que é | use para |
|---|---|---|
| `estudio` | laboratório do Sam: palco redondo com aro de luz, telão grande, hélice de DNA, tubos de ensaio gigantes | explicação, números, listas, o "o que fazer" |
| `cerebro` | dentro do cérebro: neurônios com sinapses piscando, moléculas flutuando | cérebro, sono, foco, cafeína, humor |
| `arteria` | dentro de uma artéria: o Sam surfa numa hemácia, as células passam | sangue, pressão, coração, colesterol |
| `quarto` | quarto à noite: cama, janela com lua, despertador, abajur | sono, noite, celular na cama |
| `cozinha` | cozinha de manhã: cafeteira soltando vapor, fruteira, geladeira, janela com sol | comida, café, açúcar, água, hábitos da manhã |

Dentro de `cena` também valem `"tela": "clip.mp4"` (mídia no telão/holograma) e `"fluxo": 1.5` (velocidade das hemácias).

## Cartões e gráficos por cima (`tela`)

No 9:16 todos ficam dentro da área segura e **quebram a linha** sozinhos (nada sai cortado na borda).

| tipo | campos | uso |
|---|---|---|
| `gancho` | `txt` (use `\n`), `destaque` [palavras amarelas] | frase gigante dos 2–3 primeiros segundos |
| `alerta` | `txt`, `titulo` (padrão "HEALTH RISK"), `fonte` | risco à saúde (faixa vermelha) |
| `cuidado` | `txt`, `titulo` (padrão "DO THIS"), `fonte` | o que fazer (faixa verde) |
| `fato` | `txt`, `titulo` (padrão "FACT"), `fonte` | curiosidade com fonte (faixa azul) |
| `numero` | `de`, `ate`, `casas`, `prefixo`, `sufixo`, `txt` | contador gigante |
| `lista` | `titulo`, `estilo` (`cuidado`/`risco`), `itens` [{ `txt`, `palavra` }] | lista que vai marcando item por item |
| `rotulo` | `txt`, `alvo` | etiqueta com seta. `alvo`: `"cabeca"`, `"mao"`, `"tela"`, nome de um objeto que está na cena (`"cafeina"`) ou âncora do cenário |
| `carimbo` | `txt`, `cor` (`vermelho`, `verde`, `azul`, `laranja`, `roxo`), `sub` | "MYTH", "TRUE", "PAID", "STILL TIRED" (com batida de câmera) |
| `cartao` | `txt` | balão curto de piada |
| `placa` | `txt`, `seta` | placa de aviso pendurada ("WORST PART AHEAD") |
| `nome` | `nome`, `sub` | apresenta um órgão como personagem |
| `review` | `nome`, `sub`, `estrelas` (0–5), `app` | avaliação engraçada |

**Âncoras dos cenários** (para `rotulo` e `aponta`):
- artéria: `celula1`, `celula2`, `celula3`, `globulo_branco`;
- cérebro: `neuronio`, `neuronio2`, `sinapse`;
- quarto: `cama`, `relogio`, `janela`;
- cozinha: `cafeteira`, `janela`, `geladeira`;
- estúdio: `tela`, `dna`.

## Catálogo

- **Planos:** geral, medio, perto, rosto, baixo, lateral, alto, tela, objeto, detalhe
- **Poses:** idle, apontar, apontar_lado, apontar_esq, apontar_cima, dar_de_ombros, maos_ao_alto, susto, comemorar, maos_na_cintura, acenar, erguer, segurar, sarcasmo, sarcasmo_esq, bracos_cruzados, explicar, explicar_esq
- **Expressões:** deadpan, serio, neutro, cetico, sorriso, orgulhoso, surpreso, assustado, feliz, olhos_fechados, irritado, sarcastico, revirando, julgando, preocupado
- **Sons:** whoosh, whoosh_leve, pop, ding, carimbo, alerta, tick, boing, coracao, scratch, plim, erro, sucesso, riser, impacto. Os cartões, objetos, telão e trocas de cena já tocam um som sozinhos.

## Receita de 61–90 s que prende (150 a 210 palavras faladas)

1. **Gancho (0–3 s):** `gancho` e uma fala sobre o corpo de quem assiste. Se der, o Sam já segura o objeto do assunto (`segura`).
2. **Promessa (3–6 s):** uma pergunta aberta ("so why do you crash in the afternoon?").
3. **Escada (6–80 s):** 3 a 6 degraus que pioram (minuto a minuto, hora a hora, mito vs fato).
   - Use `tag` em cada degrau, que vira relógio no telão.
   - Em cada degrau entram um cartão ou o telão, uma piada do Sam e, quando o assunto pede, outro cenário (`mergulho` para entrar no corpo).
4. **Virada (meio):** "But that's not even the worst part." com `placa` ou `alerta`.
5. **Cuidados (fim):** `lista` estilo cuidado com 2 a 4 itens práticos, mais um `fato` com fonte.
6. **Fecho:** a resposta da pergunta aberta e uma piada que chama de volta o começo, com `carimbo`.

## Exemplo completo

Veja `exemplo-roteiro-v8.json`, o episódio "Your Morning Coffee Is Lying to You", com 72 s e 7 cenas (cozinha → cérebro → artéria → estúdio → quarto → cérebro → estúdio).
