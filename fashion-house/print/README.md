# Fashion House: the boxed edition

Every printed part of the table game is generated from the same data the app
plays by. Change the game, run one command, and the board, cards, mats,
reference cards and rulebook all update.

```
cd fashion-house
npm install
npm run print                 # everything, about 40 seconds
npm run print -- cards        # just some parts: cards board mats tokens rules box
npm run print -- --fast       # skip the per-card PNGs
```

Needs Google Chrome (set `CHROME_PATH` if it is not `/usr/bin/google-chrome`).
Output goes to `print/out/` (not committed).

## Where to change things

| You want to change | Edit | Then |
|---|---|---|
| A card, a space, a price, any rule number | `src/engine/data.ts` | the app and the print both change |
| Something that only exists on the table (walk dice, follower steps, banknotes, fabric copies) | `print/physical.ts` → `PHYSICAL` | |
| Card, board, box or token sizes, bleed, dpi | `print/physical.ts` → `SPEC` | |
| Space text on the board, rulebook wording | `print/text.ts`, `print/rulebook.tsx` | |
| A card's layout | `print/cards.tsx` | |
| Better art | drop it in `print/art-hires/` with the app's file name, e.g. `print/art-hires/muses/m-moth.jpg` | it replaces the web art in print only |

Add a muse, trend, celebrity or space in `data.ts` and its card or board space
appears on the next build. The board needs the space count to stay a multiple
of four (currently 28: 7 a side).

## What comes out

`print/out/pnp/` (print and play, A4/A5):
cards-a4.pdf (faces, each sheet followed by its backs, mirrored for long-edge duplex) ·
money-a4.pdf · tokens-a4.pdf · board-a4-tiles.pdf (6 tiles, 10 mm overlap) ·
player-mats-a4.pdf · reference-a5.pdf (double-sided) · lookbook-pad-a5.pdf · rulebook-a5.pdf

`print/out/press/` (for a manufacturer):
cards/<deck>/<id>.png and _back.png, 69 × 94 mm at 300 dpi (63 × 88 poker + 3 mm bleed);
`_x3` in a file name is the quantity · money/ (44 × 63 mini + bleed) ·
board-457mm.pdf (18 in quad-fold + 3 mm bleed) · token-sheet.pdf (magenta die lines) · box-wrap.pdf

`print/out/components.csv`: the bill of materials with quantities.
`print/out/art-needing-hires.txt`: art that is still web resolution.

## Table rules that differ from the app

Kept to the minimum that a table without a computer needs. All in `PHYSICAL`:

1. **The walk** is 3 dice, each 4+ scores 1 (0–3), replacing the timing game.
2. **Followers** move in steps of 500 and round down.
3. **Fashion Shoot** gives 500 followers per 3 points of the featured look (app: 150 per point).
4. **Fabric Market** draws from a 36-card deck (3 of each fabric), revealing 3 different fabrics.
5. Solo play against bots is app-only.
