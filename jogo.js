// Tribunal do Pavê — motor do jogo (lógica pura + interface).
// A lógica pura é exportável para testes em Node; a interface só roda no navegador.
const LIMITE_INTIMACOES = 2;

function casoValido(c) {
  return !!c
    && typeof c.titulo === 'string' && c.titulo.length > 0
    && typeof c.crime === 'string'
    && Array.isArray(c.reus) && c.reus.length >= 2
    && c.reus.every(r => typeof r === 'string' && r.length > 0)
    && Number.isInteger(c.culpa) && c.culpa >= 0 && c.culpa < c.reus.length
    && Array.isArray(c.provas)
    && c.provas.every(p => Array.isArray(p) && p.length === 2
      && typeof p[0] === 'string' && typeof p[1] === 'string')
    && typeof c.fim === 'string';
}

function casosValidos(lista) {
  return Array.isArray(lista) ? lista.filter(casoValido) : [];
}

function embaralhar(lista, rng = Math.random) {
  const a = Array.from(lista);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function tituloPara(acertos, total) {
  if (total > 0 && acertos === total) return 'Meritíssimo do Merengue';
  if (total > 0 && acertos / total >= 0.6) return 'Juiz do Cafezinho';
  return 'Estagiário da Farofa';
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { LIMITE_INTIMACOES, casoValido, casosValidos, embaralhar, tituloPara };
}

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);
  let pauta, rodada, acertos, ata, ouvidas, encerrado;
  let somLigado = true;
  try { somLigado = localStorage.getItem('pave-som') !== 'off'; } catch (e) { /* sem storage */ }

  function botao(texto, acao, classe = '') {
    const b = document.createElement('button');
    b.textContent = texto; b.className = classe; b.onclick = acao; return b;
  }

  function martelo() {
    if (!somLigado) return;
    try {
      const ctx = martelo.ctx || (martelo.ctx = new (window.AudioContext || window.webkitAudioContext)());
      if (ctx.state === 'suspended') ctx.resume();
      [0, 0.16].forEach(atraso => {
        const t = ctx.currentTime + atraso;
        const osc = ctx.createOscillator(), ganho = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(190, t);
        osc.frequency.exponentialRampToValueAtTime(70, t + 0.09);
        ganho.gain.setValueAtTime(0.5, t);
        ganho.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
        osc.connect(ganho).connect(ctx.destination);
        osc.start(t); osc.stop(t + 0.12);
      });
    } catch (e) { /* áudio indisponível: a sessão continua em silêncio */ }
  }

  function atualizarSom() {
    el('som').textContent = somLigado ? '🔊 Martelo ligado' : '🔇 Martelo mudo';
    el('som').setAttribute('aria-pressed', String(somLigado));
  }
  el('som').onclick = () => {
    somLigado = !somLigado;
    try { localStorage.setItem('pave-som', somLigado ? 'on' : 'off'); } catch (e) { /* idem */ }
    atualizarSom();
    if (somLigado) martelo();
  };
  atualizarSom();

  function mostrarRecorde() {
    try {
      const r = JSON.parse(localStorage.getItem('pave-recorde') || 'null');
      if (r && r.total > 0) {
        el('recorde').textContent = ' · RECORDE: ' + r.acertos + '/' + r.total + ' (' + r.titulo + ')';
      }
    } catch (e) { /* recorde ilegível: ignora */ }
  }
  mostrarRecorde();

  function iniciar() {
    const validos = casosValidos(typeof casos !== 'undefined' ? casos : []);
    pauta = embaralhar(validos);
    rodada = 0; acertos = 0; ata = [];
    if (!pauta.length) {
      encerrado = true;
      el('meta').textContent = 'SESSÃO SUSPENSA';
      el('title').textContent = 'Nenhum caso válido na pauta';
      el('story').textContent = 'O escrivão não encontrou casos utilizáveis em casos.js. '
        + 'Confira se cada caso tem titulo, crime, reus (pelo menos dois), culpa dentro do '
        + 'intervalo de reus, provas e fim — depois recarregue a página.';
      el('hearing').hidden = true; el('next').hidden = true; el('receipt').hidden = true;
      el('ruling').textContent = '';
      return;
    }
    mostrar();
  }

  function meta() {
    el('meta').textContent = 'AUDIÊNCIA ' + (rodada + 1) + ' / ' + pauta.length
      + ' · ' + acertos + ' acerto(s)';
  }

  function mostrar() {
    const caso = pauta[rodada];
    encerrado = false; ouvidas = 0;
    meta();
    el('title').textContent = caso.titulo; el('story').textContent = caso.crime;
    el('hearing').hidden = false; el('next').hidden = true; el('receipt').hidden = true;
    el('ruling').classList.remove('carimbado');
    for (const id of ['notes', 'votes', 'ruling', 'witnesses']) el(id).replaceChildren();
    for (const [nome, fala] of caso.provas) {
      const b = botao(nome, () => {
        if (encerrado || b.disabled || ouvidas >= LIMITE_INTIMACOES) return;
        ouvidas++; b.disabled = true;
        const q = document.createElement('blockquote');
        q.textContent = nome + ' — “' + fala + '”'; el('notes').append(q);
        if (ouvidas === LIMITE_INTIMACOES) {
          for (const w of el('witnesses').children) w.disabled = true;
        }
      });
      el('witnesses').append(b);
    }
    caso.reus.forEach((nome, i) => el('votes').append(botao(nome, () => julgar(i), 'vote')));
  }

  function julgar(i) {
    if (encerrado) return;
    encerrado = true;
    const caso = pauta[rodada]; const certo = i === caso.culpa;
    if (certo) acertos++;
    ata.push(caso.titulo + ' — voto: ' + caso.reus[i]
      + '. Responsável: ' + caso.reus[caso.culpa] + '. ' + caso.fim);
    for (const id of ['votes', 'witnesses']) for (const b of el(id).children) b.disabled = true;
    el('ruling').textContent = (certo ? 'Veredito confirmado. ' : 'Recurso aceito! ') + caso.fim;
    el('ruling').classList.add('carimbado');
    meta(); martelo();
    el('next').textContent = rodada + 1 === pauta.length ? 'Encerrar sessão' : 'Próxima audiência →';
    el('next').hidden = false;
    el('next').focus();
  }

  el('next').onclick = () => {
    if (rodada === pauta.length) { iniciar(); return; }
    rodada++;
    if (rodada < pauta.length) { mostrar(); return; }
    const titulo = tituloPara(acertos, pauta.length);
    el('hearing').hidden = true;
    el('meta').textContent = 'ATA FINAL · ' + acertos + ' / ' + pauta.length;
    el('title').textContent = titulo;
    el('story').textContent = 'Sessão encerrada. A louça continua sem advogado.';
    el('ruling').textContent = 'Você identificou o responsável em ' + acertos
      + ' de ' + pauta.length + ' casos.';
    el('ruling').classList.remove('carimbado');
    el('receipt').hidden = false; el('next').textContent = 'Abrir nova sessão';
    try {
      const r = JSON.parse(localStorage.getItem('pave-recorde') || 'null');
      if (!r || acertos / pauta.length > r.acertos / r.total) {
        localStorage.setItem('pave-recorde',
          JSON.stringify({ acertos, total: pauta.length, titulo }));
      }
    } catch (e) { /* sem storage, sem recorde */ }
    mostrarRecorde();
  };

  el('receipt').onclick = () => {
    const url = URL.createObjectURL(new Blob(
      [['TRIBUNAL DO PAVÊ', el('title').textContent,
        acertos + ' / ' + pauta.length, ...ata].join('\n\n')],
      { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'ata-do-pave.txt'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  document.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tecla = e.key.toLowerCase();
    if (encerrado) {
      if (tecla === 'enter' && !el('next').hidden) { e.preventDefault(); el('next').click(); }
      return;
    }
    const testemunhas = { a: 0, s: 1, d: 2 };
    if (tecla in testemunhas) {
      const b = el('witnesses').children[testemunhas[tecla]];
      if (b && !b.disabled) b.click();
    } else if (['1', '2', '3'].includes(tecla)) {
      const b = el('votes').children[Number(tecla) - 1];
      if (b && !b.disabled) b.click();
    }
  });

  iniciar();
}
