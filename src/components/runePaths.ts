// Shared by the seals and the breaking splash.

/*
 * Elder Futhark, drawn as strokes so each rune can be carved in like the rest of the seal.
 * Every rune sits in an 8 × 16 cell (x 0–8, y 0–16, top at y 0), its stave on the centre line.
 */
export const RUNE_PATHS: Record<string, string> = {
  ᚨ: 'M4 0V16M4 0L8 4M4 5L8 9', // ansuz · A
  ᛒ: 'M2 0V16M2 0L7 4L2 8L7 12L2 16', // berkanan · B
  ᚲ: 'M7 3L2 8L7 13', // kaunan · C, K
  ᛞ: 'M0 0V16M8 0V16M0 0L8 16M8 0L0 16', // dagaz · D
  ᛖ: 'M1 16V0L4 5L7 0V16', // ehwaz · E
  ᚷ: 'M0 0L8 16M8 0L0 16', // gebo · G
  ᚺ: 'M1 0V16M7 0V16M1 5L7 11', // hagalaz · H
  ᛁ: 'M4 0V16', // isaz · I
  ᛚ: 'M3 0V16M3 0L8 5', // laguz · L
  ᛗ: 'M0 0V16M8 0V16M0 0L8 8M8 0L0 8', // mannaz · M
  ᚾ: 'M4 0V16M1 5L7 11', // naudiz · N
  ᛟ: 'M4 0L8 5L1 16M4 0L0 5L7 16', // othala · O
  ᛈ: 'M1 0V16M1 0L5 4L8 1M1 16L5 12L8 15', // perthro · P
  ᚱ: 'M2 0V16M2 0L7 4L2 8L7 16', // raido · R
  ᛊ: 'M6 0L2 7L6 9L2 16', // sowilo · S
  ᛏ: 'M4 0V16M0 4L4 0L8 4', // tiwaz · T
  ᚢ: 'M1 16V0L7 5V16', // uruz · U
  ᚹ: 'M2 0V16M2 0L7 4L2 8', // wunjo · V, W
  ᚠ: 'M2 0V16M2 5L7 1M2 10L7 6', // fehu · F (first of the futhark)
  ᚦ: 'M2 0V16M2 4L7 8L2 12', // thurisaz · TH
  ᛃ: 'M4 1L0 5L4 9M4 7L8 11L4 15', // jera · J
  '᛫': 'M5.4 8A1.4 1.4 0 1 1 2.6 8A1.4 1.4 0 1 1 5.4 8', // separator dot
};

/** The runes alone, without the separator: what flickers inside a redaction. */
export const RUNE_LETTERS = Object.keys(RUNE_PATHS).filter((r) => r !== '᛫');

/** The first twelve runes of the Elder Futhark, in order: the marks for every five seconds. */
export const FUTHARK_ORDER = ['ᚠ', 'ᚢ', 'ᚦ', 'ᚨ', 'ᚱ', 'ᚲ', 'ᚷ', 'ᚹ', 'ᚺ', 'ᚾ', 'ᛁ', 'ᛃ'];
