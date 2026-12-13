# Design system: Concept A, Christmas Game Show

Approved December 13, 2026. This combines two style references: the bold red and green "gift exchange game" poster (pine garland, red ornaments, ribbon banner, round green sticker) and the cream die-cut "name picker" badge (red bow, holly, green ribbon subtitle).

Live mockups: [design canvas](https://claude.ai/artifact/NHe4Kcxv2r4LQ3DMZrg2uc). The source files are in `design/mockups/`.

## Colors

| Name | Hex | Use |
| --- | --- | --- |
| Santa red | `#C8102E` | Main buttons, recipient names, slot cabinet |
| Pine green | `#1F6B3A` | Titles, ribbons, secondary buttons |
| Cream | `#FFF6E5` | Page background |
| Badge cream | `#FFFDF7` | Cards, badge, reel windows |
| Gold | `#E8B33A` | Trim, bulbs, selected glow (decoration only, never text) |
| Cocoa brown | `#3A2418` | Body text |
| Deep red | `#8E0B20` | Red button shadows |
| Dark green | `#14492A` | Green button shadows |

Contrast on cream: red text 5.5:1, green text 6.1:1, brown text 13.5:1. White on red is 5.9:1 and white on green is 6.5:1. Gold on cream is only 1.8:1, so gold is never used for text.

## Type

- **Lilita One** for titles, names, and big buttons. It's chunky, like the poster lettering.
- **Fredoka** (400 to 700) for body text. 18 to 20 px on phones, never below 16 px.

## Components

- **Title badge:** cream card with a 6 px white outline, a soft tan drop shadow, a red bow with holly on top, and a green notched ribbon underneath.
- **Sticker:** green circle with a dashed cream inner ring, tilted about 12 degrees ("8 cousins, 1 secret!").
- **Primary button:** red, 60 to 64 px tall, fully rounded, with a 5 to 6 px deep-red shadow under it.
- **Secondary button:** green fill, or cream with a 3 px green border.
- **Slot machine:** red cabinet with gold trim, chasing light bulbs, a "Giving Slots" sign, cream reel windows, and a candy-cane lever.
- **Garland:** dark green circles along a wave, with red ornaments and warm string lights.

## Sound

On by default, unlocked by the "Let's Get Started!" tap, with a speaker button to mute. All sounds are made in code with the Web Audio API.

- **Tick:** one very short click per name rolling past, slowing down with the reel.
- **Ding ding!:** two bright notes when the reel stops.
- **Jingle:** about 3 seconds, the opening of the "Jingle Bells" chorus (public domain), played with the confetti.

## Rules

- Never use the words "buy" or "buying". Say "giving a gift to" so a homemade gift counts too.
- Touch targets are at least 44 x 44 px, and there is a visible gold focus ring.
- Animations turn off when the phone's reduced-motion setting is on.
- Sibling pairs never get each other, in either direction: Jack/Jo, Claire/Sam, Isabel/Felicity, Felix/Miles.
