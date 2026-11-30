import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseQuote, plainQuote, QUOTES } from './quotes';

test('brackets become hidden parts, the rest stays plain', () => {
  assert.deepEqual(parseQuote('Be still, and know that [I am God].'), [
    { text: 'Be still, and know that ', hidden: false },
    { text: 'I am God', hidden: true },
    { text: '.', hidden: false },
  ]);
  assert.deepEqual(
    parseQuote('In the beginning was the [Word], and the [Word] was with [God].').filter((p) => p.hidden).map((p) => p.text),
    ['Word', 'Word', 'God'],
  );
  assert.equal(parseQuote('So teach us to number our days.').length, 1);
});

test('screen readers get the whole sentence', () => {
  assert.equal(plainQuote('I am [Alpha] and [Omega], the beginning and the end.'), 'I am Alpha and Omega, the beginning and the end.');
});

test('every quote has a source, balanced brackets, and reads back whole', () => {
  assert.ok(QUOTES.length >= 18);
  for (const q of QUOTES) {
    assert.ok(q.source.trim(), q.text);
    assert.equal((q.text.match(/\[/g) ?? []).length, (q.text.match(/\]/g) ?? []).length, q.text);
    assert.equal(parseQuote(q.text).map((p) => p.text).join(''), plainQuote(q.text));
  }
});

test('every quote hides at least one word behind the runes', () => {
  for (const q of QUOTES) assert.ok(parseQuote(q.text).some((p) => p.hidden), `${q.source} has nothing redacted`);
});
