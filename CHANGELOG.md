# Changelog

## 1.0.0 — 2026-12-12

Primeira versão numerada (super update do ciclo de projetos).

### Adicionado
- Três casos novos — "O nome do Wi-Fi", "O karaokê das três da manhã" e
  "O elevador gourmet" — totalizando oito audiências por sessão.
- Martelo do juiz sintetizado via WebAudio ao dar o veredito, com botão para
  silenciar (preferência salva no navegador).
- Carimbo animado de VEREDITO sobre a decisão (respeita `prefers-reduced-motion`).
- Atalhos de teclado: A/S/D ouvem testemunhas, 1/2/3 votam, Enter avança.
- Recorde pessoal salvo no navegador e exibido no rodapé.
- Suíte de testes do motor (13 testes, `node --test`, zero dependências) e CI
  em Node 18, 20 e 22.

### Corrigido
- Títulos, texto final e ata estavam cravados em "cinco casos": com outra
  quantidade de casos em `casos.js`, o título máximo era inalcançável e a ata
  saía errada (ex.: "6 / 5"). Agora tudo é proporcional à pauta.
- `casos` vazio ou caso sem `provas` derrubava o jogo com página em branco.
  Casos malformados são validados e descartados; sem nenhum caso válido, o
  tribunal mostra um aviso amigável.
- `culpa` fora do intervalo criava caso impossível em silêncio (responsável
  "undefined" na ata). Agora o caso é invalidado na carga.
- Placar de acertos no cabeçalho só atualizava na audiência seguinte.
