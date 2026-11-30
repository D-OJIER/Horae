import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inscription, SEPARATOR, transliterate } from './runes';

const MOTTOS = {
  season: 'OMNIA TEMPUS HABENT',
  dawn: 'AURORA MUSIS AMICA',
  hora: 'UTERE HORA',
  rites: 'GUTTA CAVAT LAPIDEM',
  charon: 'MEMENTO MORI',
};

test('mottos are spelt letter by letter, a separator after every word', () => {
  assert.equal(transliterate('OMNIA TEMPUS HABENT').join(''), 'ᛟᛗᚾᛁᚨ᛫ᛏᛖᛗᛈᚢᛊ᛫ᚺᚨᛒᛖᚾᛏ᛫');
  assert.equal(transliterate('AURORA MUSIS AMICA').join(''), 'ᚨᚢᚱᛟᚱᚨ᛫ᛗᚢᛊᛁᛊ᛫ᚨᛗᛁᚲᚨ᛫');
  assert.equal(transliterate('UTERE HORA').join(''), 'ᚢᛏᛖᚱᛖ᛫ᚺᛟᚱᚨ᛫');
  assert.equal(transliterate('GUTTA CAVAT LAPIDEM').join(''), 'ᚷᚢᛏᛏᚨ᛫ᚲᚨᚹᚨᛏ᛫ᛚᚨᛈᛁᛞᛖᛗ᛫');
  assert.equal(transliterate('MEMENTO MORI').join(''), 'ᛗᛖᛗᛖᚾᛏᛟ᛫ᛗᛟᚱᛁ᛫');
});

test('V is ᚹ and C/K are ᚲ', () => {
  assert.deepEqual(transliterate('VCK'), ['ᚹ', 'ᚲ', 'ᚲ', SEPARATOR]);
});

test('every ring repeats its motto a whole number of times, about 40–44 marks round', () => {
  const counts: Record<string, number> = {};
  for (const [kind, motto] of Object.entries(MOTTOS)) {
    const pass = transliterate(motto);
    const ring = inscription(motto);
    assert.equal(ring.length % pass.length, 0, `${kind} is cut off part-way`);
    assert.deepEqual(ring.slice(0, pass.length), pass);
    assert.equal(ring.at(-1), SEPARATOR, `${kind} must close with a separator before the first rune`);
    assert.ok(ring.length >= 38 && ring.length <= 44, `${kind} has ${ring.length} marks`);
    counts[kind] = ring.length;
  }
  assert.deepEqual(counts, { season: 40, dawn: 38, hora: 44, rites: 40, charon: 39 });
});

test('a letter with no rune is refused rather than dropped', () => {
  assert.throws(() => transliterate('QUIZ'));
});
