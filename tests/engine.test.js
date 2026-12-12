const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { LIMITE_INTIMACOES, casoValido, casosValidos, embaralhar, tituloPara } =
  require('../jogo.js');

const valido = () => ({
  titulo: 'Caso', crime: 'Algo sumiu.', reus: ['A', 'B', 'C'], culpa: 1,
  provas: [['X', 'viu tudo']], fim: 'Era o B.'
});

test('limite de intimações é dois', () => {
  assert.equal(LIMITE_INTIMACOES, 2);
});

test('caso bem formado é válido', () => {
  assert.equal(casoValido(valido()), true);
});

test('culpa fora do intervalo invalida o caso', () => {
  for (const culpa of [-1, 3, 9, 1.5, '1', undefined]) {
    assert.equal(casoValido({ ...valido(), culpa }), false, String(culpa));
  }
});

test('caso sem provas ou com provas malformadas é inválido', () => {
  assert.equal(casoValido({ ...valido(), provas: undefined }), false);
  assert.equal(casoValido({ ...valido(), provas: 'X' }), false);
  assert.equal(casoValido({ ...valido(), provas: [['X']] }), false);
  assert.equal(casoValido({ ...valido(), provas: [[1, 'viu']] }), false);
  assert.equal(casoValido({ ...valido(), provas: [] }), true); // sem testemunhas, ainda julga
});

test('réus insuficientes ou vazios invalidam o caso', () => {
  assert.equal(casoValido({ ...valido(), reus: ['A'] }), false);
  assert.equal(casoValido({ ...valido(), reus: ['A', ''] }), false);
  assert.equal(casoValido({ ...valido(), reus: 'ABC' }), false);
});

test('campos de texto ausentes invalidam o caso', () => {
  for (const campo of ['titulo', 'crime', 'fim']) {
    const c = valido(); delete c[campo];
    assert.equal(casoValido(c), false, campo);
  }
  assert.equal(casoValido(null), false);
  assert.equal(casoValido(undefined), false);
});

test('casosValidos filtra inválidos e tolera entrada estranha', () => {
  assert.equal(casosValidos([valido(), null, { ...valido(), culpa: 9 }]).length, 1);
  assert.deepEqual(casosValidos([]), []);
  assert.deepEqual(casosValidos(undefined), []);
  assert.deepEqual(casosValidos('casos'), []);
});

test('embaralhar preserva os itens e não altera o original', () => {
  const original = [1, 2, 3, 4, 5, 6, 7, 8];
  const copia = embaralhar(original, () => 0);
  assert.deepEqual([...copia].sort((a, b) => a - b), original);
  assert.deepEqual(original, [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.notDeepEqual(copia, original);
});

test('embaralhar com rng determinístico é reproduzível', () => {
  let s = 42;
  const rng = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  const a = embaralhar([1, 2, 3, 4, 5], rng);
  s = 42;
  assert.deepEqual(embaralhar([1, 2, 3, 4, 5], rng), a);
});

test('título máximo exige gabaritar, com qualquer nº de casos', () => {
  assert.equal(tituloPara(5, 5), 'Meritíssimo do Merengue');
  assert.equal(tituloPara(6, 6), 'Meritíssimo do Merengue');
  assert.equal(tituloPara(8, 8), 'Meritíssimo do Merengue');
  assert.equal(tituloPara(7, 8), 'Juiz do Cafezinho');
});

test('título intermediário a partir de 60%', () => {
  assert.equal(tituloPara(3, 5), 'Juiz do Cafezinho');
  assert.equal(tituloPara(4, 5), 'Juiz do Cafezinho');
  assert.equal(tituloPara(5, 8), 'Juiz do Cafezinho');
  assert.equal(tituloPara(2, 5), 'Estagiário da Farofa');
  assert.equal(tituloPara(0, 8), 'Estagiário da Farofa');
  assert.equal(tituloPara(0, 0), 'Estagiário da Farofa');
});

test('casos.js publicado: 8 casos, todos válidos e dedutíveis', () => {
  const fonte = fs.readFileSync(path.join(__dirname, '..', 'casos.js'), 'utf8');
  const casos = new Function(fonte + '; return casos;')();
  assert.equal(casos.length, 8);
  assert.equal(casosValidos(casos).length, 8);
  for (const c of casos) {
    assert.equal(c.reus.length, 3, c.titulo);
    assert.equal(c.provas.length, 3, c.titulo);
    assert.equal(new Set(c.reus).size, 3, c.titulo);
  }
  assert.equal(new Set(casos.map(c => c.titulo)).size, 8);
});

test('risadas.txt continua com 1.024 jurados', () => {
  const risadas = fs.readFileSync(path.join(__dirname, '..', 'risadas.txt'), 'utf8');
  assert.equal(risadas.length, 1024);
  assert.match(risadas, /^k+$/);
});
