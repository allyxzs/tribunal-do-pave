# ⚖️ Tribunal do Pavê

[![CI](https://github.com/allyxzs/tribunal-do-pave/actions/workflows/ci.yml/badge.svg)](https://github.com/allyxzs/tribunal-do-pave/actions/workflows/ci.yml)
![versão 1.0.0](https://img.shields.io/badge/vers%C3%A3o-1.0.0-245349)
![testes 13 passando](https://img.shields.io/badge/testes-13_passando-brightgreen)
![dependências 0](https://img.shields.io/badge/depend%C3%AAncias-0-blue)
![HTML CSS JS](https://img.shields.io/badge/HTML_CSS_JS-vanilla-orange)
![idioma pt-BR](https://img.shields.io/badge/idioma-pt--BR-yellow)

Jogo brasileiro de dedução culinária para um jogador. A cada audiência, um delito
de sobremesa, três réus doces e três testemunhas — mas você só tem **duas
intimações** por caso. Ouça, deduza, dê o veredito (com martelada e carimbo) e,
ao fim da sessão, baixe a **ata do julgamento**. São **oito casos** em ordem
sorteada e três títulos possíveis, de *Estagiário da Farofa* a *Meritíssimo do
Merengue*. Os 1.024 jurados são uma homenagem ao `risadas.txt`, incluído como
lembrança.

![Demonstração do Tribunal do Pavê](assets/demo.gif)

## Jogar

👉 **https://allyxzs.github.io/tribunal-do-pave/**

Também funciona offline: baixe o repositório e abra `index.html` no navegador.
Nenhuma instalação necessária.

## Como funciona

- **Audiências**: oito casos sorteados por sessão — do áudio de 11 minutos ao
  karaokê das três da manhã.
- **Duas intimações por caso**: escolha bem quais testemunhas ouvir; a terceira
  fica em silêncio (e o culpado agradece).
- **Veredito**: martelo do juiz sintetizado (dá para silenciar), carimbo de
  VEREDITO e a explicação completa do delito.
- **Ata final**: título conforme seu desempenho e ata baixável em `.txt` com
  voto, responsável e desfecho de cada caso.
- **Recorde**: seu melhor desempenho fica salvo no navegador e aparece no rodapé.
- **Teclado**: `A`/`S`/`D` ouvem testemunhas, `1`/`2`/`3` votam, `Enter` avança.

## Capturas

![Audiência aberta](assets/print-audiencia.png)

![Veredito carimbado](assets/print-veredito.png)

![Ata final](assets/print-ata-final.png)

![No celular](assets/print-mobile.png)

## Inventar um caso

Edite `casos.js`. Cada caso guarda `titulo`, `crime`, três `reus`, o índice do
`culpa` (começando em zero), três `provas` no formato `[testemunha, depoimento]`
e a explicação do veredito em `fim`. Pode adicionar quantos casos quiser: os
títulos e a ata acompanham a quantidade. Casos malformados (culpa fora do
intervalo, provas faltando etc.) são descartados com segurança em vez de travar
a sessão — e se nenhum caso for válido, o tribunal avisa em vez de quebrar.

## Desenvolvimento

```bash
npm run check   # sintaxe de jogo.js e casos.js
npm test        # 13 testes do motor (node --test, zero dependências)
```

A lógica pura (validação de casos, embaralhamento, títulos) vive em `jogo.js` e
é exportável para Node; a interface só roda no navegador. O CI roda sintaxe,
testes e um smoke test em Node 18, 20 e 22.

## Limites honestos

- É um jogo de dedução leve: com duas intimações bem escolhidas, todo caso é
  solúvel; votando no escuro, é 1 em 3.
- O recorde e a preferência de som vivem só no `localStorage` daquele navegador.
- O som do martelo é sintetizado via WebAudio — sem arquivos de áudio.
- A verificação foi feita em Chromium headless e Node; nenhum jurado de verdade
  foi consultado (os 1.024 são de mentirinha, mas riem de verdade no
  `risadas.txt`).
