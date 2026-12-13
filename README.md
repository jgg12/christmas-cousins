# Merry Christmas, Cousins!

A small Christmas gift exchange website for eight cousins. Each cousin picks their name, pulls a slot machine lever, and finds out who they are giving a gift to this year.

## Status

| Phase | Status |
| --- | --- |
| 1. Planning | Approved |
| 2. Visual design (Concept A, Christmas Game Show) | Approved December 13, 2026 |
| 3. Elf illustrations | Placeholder cartoon elves for now |
| 4. Gift pairings | Drawn, checked, and approved December 13, 2026 |
| 5. Build | Ready for you to try |
| 6. Testing | Not started |
| 7. GitHub Pages launch | Not started |

## Try it on your computer

The site needs a small local server, because browsers won't load its data files if you double-click `index.html`. In this folder, run:

```bash
npm start
```

Then open one of these:

- **Test mode, with fake pairings:** <http://localhost:8000/?test=1>. Use this one to stay surprised. It shows a "Test mode: fake pairings" label.
- **The real thing:** <http://localhost:8000/>. This shows the real pairings.

To try it on a phone on the same Wi-Fi, run `npm run start:phone` instead and open `http://<your computer's IP address>:8000/?test=1` on the phone. Stop it with Control-C when you're done, because it shares this whole folder with your Wi-Fi network.

## What's here

- `index.html` has all four screens. `css/` has the styling, with colors and fonts in `css/theme.css`.
- `js/` has one file per job: `app.js` (screens), `data.js` (looks up the pairings), `slots.js` (slot machine), `reveal.js`, `share.js` (gift card), `sound.js`, and `elves.js`.
- `assets/images/decorations/` has the garland, bow, and gifts.

- `docs/project-plan.md` is the full plan: requirements, roadmap, architecture, how pairings stay the same, and open decisions.
- `docs/design-system.md` covers colors, fonts, components, and wording rules.
- `design/mockups/` holds the approved design mockups. These are design files from the Claude design canvas, not the finished site. They need the canvas to render, so view them at the [design canvas](https://claude.ai/artifact/NHe4Kcxv2r4LQ3DMZrg2uc).
  - Approved flow: `Main` (welcome), `Pick` (who are you?), `Slots` (two-reel slot machine), `Reveal`, `Card` (share card), `Style` (style tile), and `Elf` (placeholder elf).
  - Saved backup idea: `Finder`, `Result`, and `FinderCard`, a one-reel "Cousin finder" with a name dropdown and no elves.
- `data/participants.json` has the year, the cousins' names, the sibling pairs who can't get each other, and each elf's colors.
- `data/2026/assignments.json` has the approved pairings. Don't open it if you want to stay surprised.
- `tools/` has the script that draws the pairings, the script that checks them, and their tests.

## Pairing tools

These need [Node.js](https://nodejs.org) and nothing else.

| Command | What it does |
| --- | --- |
| `node tools/generate-assignments.js` | Shows a draw on screen and saves nothing. Every run is a new draw. |
| `node tools/generate-assignments.js --write` | Makes a new draw, shows it, and saves it to `data/2026/assignments.json`. It won't replace a saved draw unless you add `--force`. |
| `node tools/validate-assignments.js` | Checks the saved draw against the rules without showing it. |
| `npm test` | Tests the rules on thousands of throwaway draws. |

The default draw is one big loop, so no two cousins give to each other. Add `--mode=random` to allow swaps.

## Link preview picture

When someone texts the link, phones show `assets/images/link-preview.jpg`. The tags at the top of `index.html` point to it at `https://jgg12.github.io/christmas-cousins/`. If the site ends up at a different address, change it there.

To remake the picture for a new year or new elves, run `npm start`, open <http://localhost:8000/design/social-card.html>, and save it as a 1200 x 630 JPEG.

## Before launch

- **Fonts:** Lilita One and Fredoka load from Google Fonts for now. The plan is to keep copies in this repo, so the site makes no outside requests.
- **Next year:** change the year and names in `data/participants.json`, then make a new draw. This year's pairings stay in `data/2026/`.

## Next step

Phase 6: test on real iPhones and Android phones. Before pushing to a public GitHub repo, decide how to hide the pairings: `data/2026/assignments.json` lists them in plain text, and so does the Git history.
