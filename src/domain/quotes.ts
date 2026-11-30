// Quotes for the breaking splash. Words in [brackets] are beyond mortal comprehension:
// the splash covers them with a redaction bar of flickering runes. Every quote has at least one.

export interface Quote {
  text: string;
  source: string;
}

export const QUOTES: Quote[] = [
  { text: 'In the beginning was the [Word], and the [Word] was with [God].', source: 'John 1:1' },
  { text: 'Be still, and know that [I am God].', source: 'Psalm 46:10' },
  { text: 'I am [Alpha] and [Omega], the beginning and the end.', source: 'Revelation 22:13' },
  { text: 'And [God] said unto Moses, [I AM THAT I AM].', source: 'Exodus 3:14' },
  { text: 'To every thing there is a [season], and a [time] to every purpose under the heaven.', source: 'Ecclesiastes 3:1' },
  { text: 'So teach us to number our [days].', source: 'Psalm 90:12' },
  { text: '[Time] is a sort of river of passing events, and strong is its current.', source: 'Marcus Aurelius, Meditations 4.43' },
  { text: 'Observe due measure, for [right timing] is in all things the most important factor.', source: 'Hesiod, Works and Days' },
  { text: 'While we wait for [life], [life] passes.', source: 'Seneca, Letters 1' },
  // More in the same vein.
  { text: 'For a thousand years in [thy sight] are but as yesterday when it is past.', source: 'Psalm 90:4' },
  { text: 'One day is with the [Lord] as a thousand years, and a thousand years as one day.', source: '2 Peter 3:8' },
  { text: 'No man can find out the work that [God] maketh from the beginning to the end.', source: 'Ecclesiastes 3:11' },
  { text: 'There should be [time] no longer.', source: 'Revelation 10:6' },
  { text: '[Aion] is a child at play, moving pieces on a board; the kingship is the child’s.', source: 'Heraclitus, fragment B52' },
  { text: 'It is not possible to step twice into the same [river].', source: 'Heraclitus, fragment B91' },
  { text: '[Time], the devourer of all things.', source: 'Ovid, Metamorphoses 15.234' },
  { text: 'But meanwhile it flies, [time] flies, never to be regained.', source: 'Virgil, Georgics 3.284' },
  { text: 'What then is [time]? If no one asks me, I know; if I wish to explain it, I do not know.', source: 'Augustine, Confessions 11.14' },
  { text: 'It is not that we have a short [time] to live, but that we waste much of it.', source: 'Seneca, On the Shortness of Life 1' },
  { text: 'Seize the [day], trusting as little as possible in [tomorrow].', source: 'Horace, Odes 1.11' },
  { text: 'The [present] is the only thing of which a man can be deprived.', source: 'Marcus Aurelius, Meditations 2.14' },
];

/** A piece of a quote: plain words, or words hidden behind a redaction. */
export interface QuotePart {
  text: string;
  hidden: boolean;
}

export function parseQuote(text: string): QuotePart[] {
  const parts: QuotePart[] = [];
  const re = /\[([^\][]+)\]/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index), hidden: false });
    parts.push({ text: m[1], hidden: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), hidden: false });
  return parts;
}

/** The full sentence with the brackets removed: what screen readers hear. */
export function plainQuote(text: string): string {
  return text.replace(/[[\]]/g, '');
}
