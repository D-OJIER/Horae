// Latin mottos written in Elder Futhark for the seal inscriptions.

/** Latin letter → Elder Futhark rune. V is written ᚹ (wunjo) and C/K ᚲ (kaunan). */
export const FUTHARK: Readonly<Record<string, string>> = {
  A: 'ᚨ', B: 'ᛒ', C: 'ᚲ', D: 'ᛞ', E: 'ᛖ', G: 'ᚷ', H: 'ᚺ', I: 'ᛁ', K: 'ᚲ', L: 'ᛚ', M: 'ᛗ',
  N: 'ᚾ', O: 'ᛟ', P: 'ᛈ', R: 'ᚱ', S: 'ᛊ', T: 'ᛏ', U: 'ᚢ', V: 'ᚹ', W: 'ᚹ',
};

/** The word separator. */
export const SEPARATOR = '᛫';

/** How many marks (runes and separators) an inscription aims for, all the way round. */
export const TARGET_MARKS = 42;

/** One pass of a motto: each word in runes, every word followed by a separator. */
export function transliterate(motto: string): string[] {
  const out: string[] = [];
  for (const word of motto.trim().toUpperCase().split(/\s+/)) {
    for (const letter of word) {
      const rune = FUTHARK[letter];
      if (!rune) throw new Error(`No Elder Futhark rune for "${letter}" in "${motto}"`);
      out.push(rune);
    }
    out.push(SEPARATOR);
  }
  return out;
}

/**
 * The whole ring: the motto repeated a whole number of times, as close to TARGET_MARKS as it gets.
 * Every pass ends with a separator, so the last mark leads cleanly back into the first rune.
 */
export function inscription(motto: string): string[] {
  const pass = transliterate(motto);
  const times = Math.max(1, Math.round(TARGET_MARKS / pass.length));
  return Array.from({ length: times }, () => pass).flat();
}
