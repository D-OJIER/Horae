# Horae

A to-do app that sorts every task by month, day and hour, and keeps the tasks you missed in a mirror of the same views instead of hiding them.

- **Season / Dawn / Hora**: month, day and hour views. Labours (monthly goals) break down into threads for a day, which you drag onto hour slots.
- **Realms**: every view can be seen through four realms. **Odyssey** holds missions in progress (and is where you add new ones), **Olympus** the completed, the **Underworld** the failed, and **Chaos** everything at once. At midnight, unfinished threads descend to the Underworld but keep their original date and hour. A mission can also have no deadline; it waits in Odyssey until you pull it onto a day.
- **Charon's crossing**: on the first open of each day, carry last night's fallen threads back or let them drink from Lethe. After 3 crossings, Charon asks you to split the thread, move it to a later Season, or let it go.
- **Rites**: a weekly habit sheet. Bind a recurring habit to some weekdays, mark each day you keep it, and watch the streak. The Underworld lists the days a rite was broken. (Rites stay in this browser; they are not part of Gist sync yet.)
- **Light / dark**: a theme switch of its own, apart from the realms.

The look follows the Mythic Interface brief in [DESIGN.md](DESIGN.md).

It is a static React app (Vite + TypeScript) with no server of its own. Threads are saved in your browser, and can optionally sync across devices through a secret GitHub Gist in your own account.

## The names

| In Horae | Means | Where it comes from |
| --- | --- | --- |
| **Horae** | The app | The Horae (Greek *Hōrai*, "hours, seasons") were the goddesses of the seasons and the hours, keepers of the right time for everything. The word gives us *hour*. |
| **Thread** | A task | The three Fates spun, measured and cut the thread of every life. Here every task is a thread. |
| **Spin** | Add a task | Clotho, the Fate who spins the thread. |
| **Measure** | Give it a month, a day or an hour | Lachesis, the Fate who measures it. |
| **Cut** | Complete it | Atropos, the Fate who cuts it. A cut thread is a finished one. |
| **Labour** | A goal for the month, made of threads | The twelve Labours of Heracles. |
| **Season · Dawn · Hora** | Month, day and hour views | The Horae's own measures of time. |
| **Rites** | Weekly habits | What is performed again and again. |
| **Odyssey · Olympus · Underworld · Chaos** | In progress · done · failed · everything | The journey still under way, the home of the gods, the land of the dead, and the void before all things. |
| **Charon** | The morning review of missed tasks | The ferryman who carries souls across the river Styx. |
| **Crossing coins** (● 2×) | How many times a task was carried back | The coin paid to Charon for the crossing. |
| **Lethe** | Let a task go without guilt | The river of forgetting. |



```sh
npm install
npm run dev       # http://localhost:5173
```

## Deploy

`npm run build` writes a static site to `dist/`. Asset paths are relative and views use the URL hash (`#season`, `#dawn`, `#hora`), so the same build works at a domain root or under a sub-path.

**Vercel:** import the repository at vercel.com/new. It detects Vite (build command `npm run build`, output `dist`); no settings to change.

**GitHub Pages:** in the repository, open Settings → Pages and set Source to **GitHub Actions**. Every push to `main` then runs [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml), which tests, builds and publishes to `https://<user>.github.io/Horae/`.

## Use it on several devices

Tap **☁ Sync** at the top of any screen:

1. [Create a GitHub token](https://github.com/settings/tokens/new?scopes=gist&description=Horae%20sync) with only the **gist** permission (a fine-grained token with *Gists: read and write* also works).
2. Paste it and press **Connect**. Horae creates a secret gist named `horae.json`, or finds the one you already have, and merges this device's threads into it.
3. On every other device, open Horae and paste the same token.

After that, each device pulls when it opens, when you come back to the tab, and every minute while it is open. It pushes about two seconds after you change something. If two devices change the same thread, the most recent change wins. Without a connection the app keeps working and syncs when it is back online.

Good to know:

- The token is stored only in that browser. Anyone with the token can read and edit your gists, so give it only the gist permission and an expiry.
- A secret gist is unlisted, not encrypted: anyone who has its link can read it.
- With sync on, the midnight descent waits for the first sync after opening, so a thread you cut on another device overnight isn't marked as missed.

## Demo (about 3 minutes)

1. **Season** → *+ Spin a Labour* → *Spin a thread from this Labour* (a couple of times).
2. **Dawn** → *Pull down* a thread from the Labour.
3. **Hora** → drag a thread from the tray onto an hour (or tap it, then *Place here*).
4. **Dawn** → *☾ Fast-forward to midnight*. Unfinished threads descend and Charon appears.
5. Carry one back. It returns with a crossing coin (● 1×).
6. **Hora** → *☾ Underworld* for the heatmap of where threads fall.

*Back to the real date* resets the demo clock.

## How it fits together

| Path | What it is |
| --- | --- |
| `src/domain/` | Pure rules: descent, crossings, Labour progress, heatmap, dates. Unit-tested. |
| `src/state.tsx` | Threads and preferences in `localStorage`, all actions (spin, cut, carry, Lethe, split…), the demo clock, and the midnight descent. |
| `src/context.ts` | Shared types and the `useHorae()` hook. |
| `src/sync/` | Gist sync: the GitHub API client, the merge rules (newest change per thread wins), and the `useGistSync` hook. |
| `src/views/` | Season, Dawn, Hora, Rites and Charon screens. |
| `src/components/` | Header, thread rows, the spin dialog, the heatmap, the Horologion, seals and living glyphs. |
| `src/index.css` | Styles; the theme sets the materials, each realm its colour, posture and layout. |

### Data model

```ts
Thread {
  id, title,
  mode: 'athena' | 'hestia' | 'hermes',  // kept for older data; no longer shown
  realm: 'olympus' | 'underworld' | 'lethe',
  level: 'season' | 'dawn' | 'hora',
  date,        // "YYYY-MM-DD", the original planned day; a Labour's deadline; null = no deadline yet
  horaSlot,    // 0–23, or null
  crossings,   // times Charon carried it back
  parentId,    // the Labour it came from
  cutAt,       // completion time, or null
  createdAt, descendedAt,
  updatedAt,   // last change; sync keeps the newer copy
}
```

**The midnight descent.** A static site cannot run a job at midnight, so the app applies it whenever it opens and when the day changes while it is open. The result is the same: the thread's realm becomes `underworld` and its date and hour are kept. Carrying a thread back is always the user's choice.

## Checks

```sh
npm test          # domain and sync rules (node:test)
npm run lint
npm run build     # includes the TypeScript check
```

## Not built yet

- Smart spinning (Gemini), Oracle's weekly reading, Ambrosia streaks, time-of-day mode auto-switch.
- The heatmap counts a thread's current fallen hour. Once carried back, its earlier miss no longer shows.
