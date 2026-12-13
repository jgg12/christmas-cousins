# Merry Christmas, Cousins! Phase 1 plan

Last updated: December 13, 2026

## 1. Project summary

We are building a small, static Christmas website where each of eight cousins picks their elf, pulls a slot-machine lever, and finds out who they are giving a gift to. The site never says "buy", so a homemade gift counts too. The answer is fixed ahead of time and never changes.

**Cousins:** Jack, Jo, Claire, Sam, Isabel, Felicity, Felix, Miles.

**Main heading:** Merry Christmas, Cousins!

**Core requirements**

- **Fair pairings.** Everyone gives one gift and gets one gift. Nobody draws themselves or their sibling: Jack and Jo, Claire and Sam, Isabel and Felicity, Felix and Miles can't get each other, in either direction. Pairings are made once, checked, and approved by you before anything goes live.
- **Same answer every time.** Any phone, any browser, any number of spins: the reels always land on the same cousin.
- **Slot machine reveal.** Two reels: the left one always shows the giver, the right one spins through names and stops on that cousin's match. This replaces the wheel as the main reveal (see section 6).
- **Personal elves.** Eight elf illustrations in one shared style, based on photos of the cousins.
- **Kid-friendly on phones.** Portrait first, big buttons (44 px or larger), text 16 px or larger, no sideways scrolling, fast loading.
- **Accessible.** Keyboard use, screen reader announcement of the result, reduced-motion option, and a mute button on every screen.
- **Shareable card.** A downloadable PNG card for each cousin that reads well in a text message.
- **Simple tech.** HTML, CSS, and plain JavaScript with JSON data files. Built and previewed as a Claude artifact, then exported to GitHub Pages. No frameworks, tracking, or backend.
- **Reusable.** Next year, change the year, names, elves, and pairings in data files without touching code.

**Still needed from you:** the cousin photographs. Only the two style screenshots came through, so Phase 3 (elves) can't start until the photos are shared.

## 2. Roadmap

Seven phases, each ending with your approval before the next one starts. No code, elf art, or pairings get made until their phase is approved.

| # | Phase | Main tasks | Deliverables | Approval checkpoint |
| --- | --- | --- | --- | --- |
| 1 | Planning | Requirements, architecture, folder layout, UX flow, design directions | This plan | You approve the plan and pick a design direction |
| 2 | Visual design | Colors, fonts, logo badge, phone mockups of all four screens, slot-machine look | Clickable design mockup artifact | You approve the look on your own phone |
| 3 | Elf illustrations | Style test with one elf, then all eight; transparent PNG/WebP at one size | 8 elf images + 1 style sheet | You approve each elf (and parents are OK with them being online) |
| 4 | Gift pairings | Write the pairing tool, run it once, run the checks | `assignments.json` + check report | You approve the final pairings |
| 5 | Build | Welcome, pick-your-elf, slot machine, reveal, share card | Working artifact (HTML/CSS/JS) | You try it end to end |
| 6 | Testing | iPhone + Android, accessibility, every cousin's reel result, refresh tests | Test checklist with results | You sign off on test results |
| 7 | Launch | Export to GitHub repo, turn on Pages, check the live link, draft the family text | Live URL + text message draft | You send the text |

**Order note:** Phases 3 and 4 don't depend on each other, so pairings can be generated while elves are in review if you want to save time.

## 3. Technical architecture

A plain static site: one HTML page, a few CSS and JS files, two JSON data files, and image assets. Sounds are made in code, so there are no audio files. The browser does all the work. Nothing runs on a server.

| Layer | What it does | Files |
| --- | --- | --- |
| Data | Cousin names, sibling pairs, elf colors or images, year | `data/participants.json` |
| Data | Approved giver to recipient pairs | `data/2026/assignments.json` |
| Pairing lookup | Loads both files, finds a cousin's match, and makes the fake pairings for test mode | `js/data.js` |
| Elves | Draws each placeholder elf, or uses an image when there is one | `js/elves.js` |
| App shell | Switches between the 4 screens, remembers the chosen cousin for the visit | `js/app.js` |
| Slot machine | Shows the giver in the left reel, spins the right reel, and stops it on the approved match | `js/slots.js` |
| Reveal | Confetti, snow, recipient elf, screen reader announcement | `js/reveal.js` |
| Share card | Draws the gift card on a Canvas, saves it as PNG, opens the phone's share sheet | `js/share.js` |
| Sound | Reel ticks, a "ding ding!", and a jingle, made with the Web Audio API. On by default, with a mute button | `js/sound.js` |
| Styling | Theme colors and fonts as CSS custom properties, layout, animations | `css/theme.css`, `css/styles.css`, `css/animations.css`, `css/responsive.css` |

**How it flows:** page loads, `app.js` reads both JSON files, the visitor picks their elf, `slots.js` looks up that cousin's recipient and spins to it, `reveal.js` celebrates, `share.js` makes the card.

**Key technical choices**

- **Slot reels:** HTML elements moved with CSS transforms (not a canvas), so names stay crisp and readable by screen readers. Easing gives a fast start and a slow, suspenseful stop.
- **Share card:** drawn with the Canvas API, saved with `toBlob`. On phones that support it, the Web Share API opens the share sheet so kids can text the card. Otherwise it downloads.
- **Fonts:** Lilita One and Fredoka, kept in `assets/fonts/` and loaded with `font-display: swap`, so there are no outside requests.
- **Images:** elves as WebP with PNG fallback, about 400 x 400 px, under 60 KB each.
- **No tracking:** no analytics, cookies, or outside scripts. A `noindex` meta tag and a `robots.txt` discourage search engines.

**Artifact first, then GitHub.** We'll build and preview it as a Claude artifact. Artifacts work best as one self-contained file, so the preview will inline the JSON, CSS, and JS. The export step splits it back into the separate files above for GitHub Pages, using relative paths so it works at `username.github.io/christmas-cousins/`.

## 4. Repository structure

This keeps your proposed layout with a few changes: `wheel.js` becomes `slots.js`, years get their own data folder, sound, theme, and a checker tool get their own files, and a `robots.txt` is added.

```
christmas-cousins/
├── index.html
├── robots.txt              # asks search engines not to index
├── README.md               # how to run, update, and redeploy
├── css/
│   ├── fonts.css           # the two fonts
│   ├── theme.css           # colors, sizes (custom properties)
│   ├── styles.css          # layout and components
│   ├── animations.css      # snow, lights, confetti, reel motion
│   └── responsive.css      # tablet and desktop adjustments
├── js/
│   ├── app.js              # screens
│   ├── data.js             # pairing lookup and test mode
│   ├── elves.js            # placeholder elves
│   ├── slots.js            # two-reel slot machine
│   ├── reveal.js           # celebration + announcement
│   ├── share.js            # PNG gift card
│   └── sound.js            # ticks, ding, and jingle, made in code
├── data/
│   ├── participants.json   # year, names, sibling rules, elf colors
│   └── 2026/
│       └── assignments.json
├── assets/
│   ├── images/
│   │   ├── elves/          # jack.webp, jo.webp ... (+ .png fallback)
│   │   ├── backgrounds/
│   │   └── decorations/    # ornaments, holly, bow, candy cane
│   └── icons/              # favicon, share preview image
├── tools/
│   ├── generate-assignments.js   # run once with Node
│   └── validate-assignments.js   # checks the rules
└── docs/
    ├── project-plan.md
    ├── design-system.md
    ├── testing.md
    └── deployment.md
```

**Why a folder per year:** next Christmas you update `data/participants.json`, the new draw goes in `data/2027/`, and 2026 stays untouched. That meets the rule about not overwriting past years.

**Not in the repo:** original photos. They stay on your computer (or in Google Drive), never in GitHub.

## 5. How pairings stay the same everywhere

The pairings are picked once, on your computer, and saved in a file. The website only reads that file. It never shuffles anything, so every phone sees the same answer.

1. **Generate once.** `tools/generate-assignments.js` shuffles the eight names into one big loop (for example A gives to B, B to C ... H to A). A single loop means nobody can draw themselves and nobody gets two gifts. The tool reshuffles until no sibling pair (Jack/Jo, Claire/Sam, Isabel/Felicity, Felix/Miles) sits next to each other in the loop, in either direction.
2. **Check.** `validate-assignments.js` confirms: 8 givers, 8 recipients, no self-matches, no sibling matches, no duplicates, every name spelled the same as in `participants.json`.
3. **Approve.** I show you the list privately (in this thread, not on the site). You approve it or ask for a re-roll.
4. **Save.** The approved list goes into `data/2026/assignments.json`. That file is the single source of truth.
5. **Spin to the answer.** When Claire pulls the lever, the code first looks up Claire's recipient in the file. Then it works out how far the right reel must turn so that name lands in the window, adds a few extra full loops for drama, and animates there. The animation only decides how the result looks, never what it is.
6. **Repeat spins.** Every spin runs the same lookup, so it always lands on the same cousin. Refreshing, switching phones, or switching browsers changes nothing because the file doesn't change.

**Example (made up, not real pairings):**

```json
{
  "year": 2026,
  "approved": "2026-12-15",
  "pairs": { "Claire": "Miles", "Miles": "Jo" }
}
```

In the real file, `pairs` is replaced by `scrambled`, which holds the same thing in Base64.

**One honest caveat:** because the site is static, the answers live in a file anyone tech-savvy could open. I'll scramble the names in the file (simple encoding) so a curious cousin can't read it at a glance, but that is a speed bump, not a lock. See section 8.

## 6. Mobile-first experience

Four screens, one tap each, designed for a phone held upright. Each screen fits without scrolling on an iPhone SE-sized screen (375 x 667 px).

### Screen 1: Welcome

- Cream badge title card (from your Secret Santa reference): **Merry Christmas, Cousins!** in green and red, with a bow and holly on top and a green ribbon banner below reading "Christmas Gift Exchange 2026".
- A row of the eight elves peeking over the bottom edge, with gentle falling snow and twinkling lights behind.
- Message: "Find out which cousin you're giving a special Christmas gift to this year!"
- Big red **Let's Get Started!** button. Tapping it also unlocks sound for the rest of the visit, because phones block sound until someone taps. A small speaker button in the corner mutes it.

### Screen 2: Who are you?

- Heading: "Which elf are you?"
- A 2 x 4 grid of large cards, one per cousin: elf picture plus name in big type. Each card is at least 150 px tall.
- Tapping a card gives it a gold glow and a check mark, and a bar slides up: "You're Claire? **Yes, that's me!**". To change it, tap a different card.
- Cards are real buttons, so keyboard and screen reader users can pick too.

### Screen 3: Slot machine (replaces the wheel)

- Heading: "Claire, are you ready to find out who you got?"
- A festive slot machine cabinet: red body, gold trim, light-bulb border that chases around the edge, candy-cane lever on the right side.
- **Two windows, side by side:**
  - **Left reel = FROM.** Always shows the cousin who picked their name, from the moment the screen opens. It never spins.
  - **Right reel = TO.** Empty until the spin starts, and the only reel that spins. It runs through the other seven elves and names, slows down, ticks past a couple of names for suspense, then stops on Claire's match.
  - A gold arrow between the windows: Claire's elf → recipient's elf.
- A big **Spin!** button under the reels. Tapping it or pulling the lever does the same thing.
- The spin lasts about 6 seconds: fast start, slow stop. After a pause of about a second on the matched name, the gift reveal opens by itself. There is no extra button to tap.
- The button greys out from the spin until the reveal opens, so double taps can't start a second spin.
- **Sound:** one tick for each name that rolls past, slowing down with the reel, then "ding ding!" when it stops.
- Claire's own name never appears on the right reel.
- **Reduced motion or no animation:** the reels skip the spin and fade straight to the result.

**Wheel or slots?** I recommend the slot machine as the only reveal. It's what you asked for, it reads more clearly on a narrow phone than a wheel, and two reels make "who gives to whom" obvious. Keeping both would double the build and test work for little gain. If you'd still like the wheel, it could come back as a hidden "bonus spin" later.

### Screen 4: Reveal

- "Merry Christmas, Claire!" then "You're giving a Christmas gift to..." then the recipient's name in very large type (about 56 px) with their elf popping out of a gift box.
- Confetti burst (one time, no flashing), snow, and wrapped presents along the bottom. A short jingle plays with the confetti: the opening of the "Jingle Bells" chorus, which is in the public domain.
- Message: "Time to find or make the perfect Christmas gift! Remember, it's a secret!"
- Three buttons: **Spin again** (same answer), **Save my gift card**, **Back to start**.
- Screen readers hear: "Claire, you are giving a gift to Miles."
- The full list of pairings is never shown anywhere on the site.

### Gift card (PNG)

- 1080 x 1350 px (portrait, fits a phone screen in a text thread).
- Badge title on top, giver elf and recipient elf side by side with a gold arrow, then "Claire, you're giving a gift to Miles this year!" in large type.
- Saved with one tap, or sent through the phone's share sheet where supported.

### Sound rules

- Sound is on by default, starts with the **Let's Get Started!** tap, and stays on for the visit. The speaker button mutes every sound, and the choice carries across screens.
- Spinning again or leaving the screen stops any sound still playing, so sounds never overlap.
- iPhones usually mute web sound when silent mode is on. The site leaves it that way.

## 7. Three visual design concepts

All three use pieces of both references you shared: the **bold poster** (big red and green block letters, pine garland frame, red ornaments, ribbon banner, round green sticker) and the **cream badge** (die-cut cream title card with a red bow and holly, green ribbon subtitle, warm blurred tree lights behind). I recommend Concept A, which blends the two most evenly.

|  | A. Christmas Game Show (recommended) | B. Cozy Cocoa Night | C. Santa's Workshop |
| --- | --- | --- | --- |
| Feel | Bright, loud, party-game energy | Warm, soft, storybook | Magical, nighttime, North Pole |
| Background | Cream paper with pine garland and red ornaments framing the screen (poster) | Blurred tree lights and a cocoa mug, warm glow (badge photo) | Deep navy sky, snowy workshop roofs, string lights |
| Title | Cream badge with bow and holly, red and green block letters | Same cream badge, larger, centered over the glow | Cream badge hung like a wooden workshop sign |
| Slot machine | Red cabinet, gold trim, chasing bulbs, candy-cane lever | Cream and red cabinet like a vintage toy, softer lights | Gold and green "Elf-o-Matic" machine with gears |
| Accents | Green round sticker ("8 cousins, 1 secret!"), red ribbon banners | Gingham ribbon, twine, kraft-paper gift tags | Gold stars, ornaments, falling snow |
| Colors | Red #C8102E, green #1F6B3A, cream #FFF6E5, gold #E8B33A | Red #B3262E, green #2E6B45, cream #FFF3DC, cocoa #6B4632 | Navy #13254A, green #1F6B3A, gold #F2C14E, snow #FFFFFF |
| Fonts | Chunky block display font for titles (poster style), rounded sans for body | Heavy rounded serif (badge style) for titles, rounded sans for body | Heavy rounded serif for titles, rounded sans for body |
| Risk | Busy if overdone; keep the garland to the edges | Photo backgrounds weigh more and load slower | Dark theme drifts away from both references |

**Font note:** both references use heavy display lettering. In Phase 2 I'll pick free Google Fonts that match closely (candidates: Lilita One or Bowlby One for the poster look, and a rounded heavy serif for the badge look), paired with Nunito or Fredoka for easy-to-read body text.

**Contrast check:** red and green text sits on cream, never red on green, and every text color will be checked to at least 4.5:1.

## 8. Limits, privacy, and decisions for you

### Limits to know about

- **Secrets on a static site are not truly secret.** All pairings ship to every phone. Scrambling the file stops a casual peek, not a determined one.
- **Any cousin can tap another cousin's elf** and see that cousin's match. This is the bigger real-world risk. See decision 5.
- **GitHub Pages sites are public.** Anyone with the link can open it. A free account also needs a public repository, so the code and data files are visible on GitHub too.
- **Elf illustrations from photos.** I can't turn photos into likeness-accurate illustrations myself. I can (a) write a matched set of prompts for an image tool such as ChatGPT or Gemini, then clean up, crop, and size the results, or (b) draw simpler cartoon SVG elves that match each cousin's hair, skin tone, glasses, and so on. Option (a) looks more like the kids; option (b) keeps photos out of other AI tools.
- **Saving the card differs by phone.** iPhone Safari and most Android Chrome versions can open the share sheet with the image. Older browsers fall back to a download or a long-press save.
- **Artifact vs live site.** The artifact preview is one bundled file. The exported GitHub version is split into folders. I'll test both.

### Privacy steps built in

- First names only, no last names, ages, schools, or locations.
- Original photos never go online or into the repo. Elf images get stripped of metadata.
- No analytics, cookies, or tracking. `noindex` tag plus `robots.txt`.
- Fonts self-hosted, so the site makes no outside requests.

### Decisions I need from you

- [x] **1. Approve this plan.** Approved 2026-12-13.
- [x] **2. Design direction:** Concept A, Christmas Game Show. Mockups approved 2026-12-13.
- [x] **3. Reveal:** two-reel slot machine replaces the wheel. A one-reel "Cousin finder" version is saved on its own page of the design canvas as a backup idea.
- [ ] **4. Elves:** the site uses the placeholder elves for now. Decide whether to keep them, make personalized ones (needs photos), or drop them for names only.
- [x] **5. Peeking protection:** honor system, chosen 2026-12-13. The choices were honor system (simplest), or a short code word per cousin given privately by text (recommended, about 10 minutes of extra work, still not true security).
- [x] **6. Pairing style:** one big loop, chosen 2026-12-13. The choices were one big loop with no two cousins swapping gifts (recommended), or fully random, where two cousins might give to each other. Sibling rules apply either way.
- [ ] **7. Extras on the reveal screen:** spending limit, exchange date, or wish-list hint? Tell me if any should appear.
- [x] **8. GitHub account and repo name:** `jgg12/christmas-cousins`, at `https://jgg12.github.io/christmas-cousins/`.
