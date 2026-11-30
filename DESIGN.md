# Mythic Interface: the design brief Horae follows

This is the master design instruction for Horae. Every visual change should answer to it.

## Creative direction
Combine:
1. **Expressive game UI** (the visual philosophy of Persona 5 / Persona 3 Reload): aggressive typography, asymmetric layouts, dramatic transitions, layered compositions, strong visual storytelling.
2. **Ancient mythology**: runes, sacred geometry, alchemical diagrams, forgotten civilisations, symbolic structures.
3. **Brutalism**: raw materials, imperfect textures, unconventional compositions, strong contrast.
4. **Experimental digital design**: responsive geometry, interactive environments, procedural animation, spatial interfaces.

Create original visual identities. Never reproduce existing game interfaces or assets.

## Non-negotiable rules
- No generic SaaS templates, no repetitive three-card feature rows without a reason.
- No excessive rounded cards, generic gradients or unnecessary glassmorphism.
- No decoration without purpose.
- Typography is a major visual element.
- Asymmetric, editorial compositions.
- Distinctive page transitions and meaningful interaction.
- Readability and usability come first.

## Geometric language
Reusable animated objects in SVG / CSS / Canvas / WebGL: sacred geometry, orbital structures, torus knots, fractals, runic symbols, morphing mechanical objects, procedural structures. They react to pointer, scroll and interaction. Every major site gets a unique signature visual.

## Interface
Dramatic type, angular shapes, strong contrast, unconventional alignment, expressive section transitions, layered information, dynamic feedback. Translate the philosophy; don't make everything a game menu.

## Motion
Ambient, interactive and narrative: angular wipes, geometric masks, spatial transitions, organic transformations, scroll-linked animation, pointer-responsive objects, custom loading states. Smooth, deliberate, purposeful. Protect performance.

## Adaptability
The system is a visual language, not a template. Palette, motifs, type and motion follow the project's identity.

## Implementation
Component reuse, responsive, semantic HTML, accessibility, performance, `prefers-reduced-motion` support, clean architecture, maintainable styling. Three.js only when real 3D interaction is needed.

## Quality bar
Intentionally art-directed. Recognisable without its logo. Alive without distracting. Experimental without confusing. Memorable without compromising its purpose.

---

## How Horae applies it

| Element | Choice |
|---|---|
| Signature visual | **The Horologion** (`src/components/Horologion.tsx`): a clock drawn as four rings, no hands or digits, each ring numbered in its own ancient script. From the outside in: sixty second ticks fill round the minute with a pointer on the current one, marked every five seconds by the first twelve runes of the Elder Futhark (ᚠ ᚢ ᚦ ᚨ ᚱ ᚲ ᚷ ᚹ ᚺ ᚾ ᛁ ᛃ); an accent arc sweeps clockwise through the hour, marked every five minutes in Greek numerals (ξ′ at the top, then ε′ ι′ ιε′ … νε′); twelve hour segments light up through the half-day, the current one pulsing, marked in Roman numerals I–XII; the mark for the current second-block, minute-block and hour is lit; and the innermost ring's right (morning) or left (evening) half is lit, with a turning sun or a rocking crescent at the centre. A faint hexagram turns behind it, faster in Chaos. It tilts toward the pointer and sits on the left in the Underworld. |
| Type | **Archivo** at its narrowest width and heaviest weight for skewed, layered display titles; **Cormorant Garamond** italic for oracle-voiced subtitles; Archivo with tabular numbers for everything else. |
| Surfaces | Bone paper with grain noise (Olympus) or ink-black (Underworld). 2px ink borders, hard offset shadows, zero radii, parallelogram clip-paths. No gradients, no glass. |
| Theme | Light (bone paper, ink) and dark (ink, bone) are a switch of their own, apart from the realms. |
| Realms | One colour per fate: Odyssey green (in progress), Olympus gold (done), Underworld red (failed), Chaos purple (everything). Each mission carries its fate's colour as a stripe. Each realm also changes posture: Odyssey leans forward; Olympus stands upright in serif capitals with double rules; the Underworld is the mirror image (column, stripes and shadows flip to the other side, the Horologion hangs upside down on the left); in Chaos rows tilt, the title trembles and the rings spin free. |
| Icons | Living geometric glyphs (`src/components/Glyphs.tsx`) instead of emoji: a wake curling toward a star, a sun, a sinking crescent and the eight arrows of chaos for the realms; the seals' sigils for the views; a disc whose shadow slides for the theme. They move slowly and speed up when chosen. |
| Motion | **Seal transitions** (`src/components/Seal.tsx`): on every view or realm change a seal carves itself in: an outer ring, a ring inscribed in Elder Futhark with the view's Latin motto (Season *OMNIA TEMPUS HABENT*, Dawn *AURORA MUSIS AMICA*, Hora *UTERE HORA*, Rites *GUTTA CAVAT LAPIDEM*, Charon *MEMENTO MORI*; ᚹ for V, ᚲ for C, ᛫ between words, repeated a whole number of times and spaced evenly round the full circle; spelling in `src/domain/runes.ts`), then the view's own sigil (a twelve-pointed star for Season, a rising sun for Dawn, an hourglass for Hora, three bound rings for Rites, the ferryman's obol for Charon). It is pressed like wax, then breaks open from the centre to reveal the view. Dialogs open from a circle. On the first open of a session, and every time you cross into Chaos, a **breaking splash** (`src/components/Breaking.tsx`) shows one of 21 quotes on time (`src/domain/quotes.ts`); words in brackets, the ones mortals can't comprehend, are covered by black bars of Elder Futhark runes that flicker and never settle, with an occasional one-frame glitch. After 1.7s cracks spread from the first redaction, the screen splits into shards that fall outer-first, and the redacted shards go last with their runes flaring. Gone within 2.5s; a tap or key skips it; under reduced motion the quote shows briefly and fades. Screen readers get the whole sentence. All of it is disabled under `prefers-reduced-motion`. |
| Views | Season I · Dawn II · Hora III · Rites IV, numbered like chapters. |
