// Builds every printed part of Fashion House from the game data.
//   npm run print            everything
//   npm run print -- cards   only some parts (cards, board, mats, tokens, rules, box)
//   npm run print -- --fast  skip the per-card PNGs
// Output: print/out/  (pnp/ for home printing, press/ for a manufacturer)
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer, { type Browser } from 'puppeteer-core';
import type { ReactNode } from 'react';
import { ROOT, doc, GridMarks, lowResKeys } from './lib';
import { SPEC, DECK, EDITION } from './physical';
import { decks, CardBack, CARD_CSS, CARD } from './cards';
import { boardDoc, boardTiles } from './board';
import { matsDoc, padDoc, referenceDoc } from './mats';
import { tokensDoc, moneyDoc, moneyFaces, MONEY_CSS } from './tokens';
import { rulebookDoc } from './rulebook';
import { boxDoc } from './box';
import { manifest } from './manifest';

const OUT = join(ROOT, 'print/out');
const args = process.argv.slice(2);
const fast = args.includes('--fast');
const only = args.filter((a) => !a.startsWith('--'));
const want = (part: string) => only.length === 0 || only.includes(part);

const CHROME = process.env.CHROME_PATH ?? '/usr/bin/google-chrome';

async function pdf(browser: Browser, html: string, file: string) {
  const htmlFile = file.replace(/\.pdf$/, '.html');
  writeFileSync(htmlFile, html);
  const page = await browser.newPage();
  await page.goto(`file://${htmlFile}`, { waitUntil: 'load', timeout: 300_000 });
  await page.evaluateHandle('document.fonts.ready');
  await page.pdf({ path: file, preferCSSPageSize: true, printBackground: true });
  await page.close();
  console.log('  ', file.replace(ROOT + '/', ''));
}

/** One PNG at print resolution for a single element of known size in mm. */
const shots = new Map<string, Awaited<ReturnType<Browser['newPage']>>>();
async function png(browser: Browser, css: string, node: ReactNode, wmm: number, hmm: number, file: string) {
  const key = `${wmm}x${hmm}`;
  let page = shots.get(key);
  if (!page) {
    page = await browser.newPage();
    await page.setViewport({ width: Math.round((wmm / 25.4) * 96), height: Math.round((hmm / 25.4) * 96), deviceScaleFactor: SPEC.dpi / 96 });
    shots.set(key, page);
  }
  const html = doc({ w: wmm, h: hmm, css, title: 'x' }, node);
  await page.setContent(html, { waitUntil: 'load', timeout: 120_000 });
  await page.evaluateHandle('document.fonts.ready');
  await page.screenshot({ path: file as `${string}.png`, clip: { x: 0, y: 0, width: (wmm / 25.4) * 96, height: (hmm / 25.4) * 96 } });
}

/** Card faces 3 × 3 on A4 with crop marks, each face sheet followed by its backs, mirrored for duplex. */
function cardSheets(): string {
  const A4 = { w: 210, h: 297 };
  const cw = SPEC.card.w, ch = SPEC.card.h, gap = 0;
  const cols = 3, rows = 3;
  const x0 = (A4.w - cols * cw - (cols - 1) * gap) / 2;
  const y0 = (A4.h - rows * ch - (rows - 1) * gap) / 2;
  const pages: ReactNode[] = [];
  for (const d of decks()) {
    const faces = d.items.flatMap((it) => Array.from({ length: it.copies }, () => it.face));
    for (let i = 0; i < faces.length; i += cols * rows) {
      const chunk = faces.slice(i, i + cols * rows);
      const slot = (j: number, mirror: boolean) => {
        const c = j % cols, r = Math.floor(j / cols);
        const cc = mirror ? cols - 1 - c : c;
        return { x: x0 + cc * (cw + gap), y: y0 + r * (ch + gap) };
      };
      const sheet = (mirror: boolean, content: (j: number) => ReactNode) => (
        <div className="page" key={`${d.deck}${i}${mirror}`}>
          {chunk.map((_, j) => {
            const { x, y } = slot(j, mirror);
            return (
              <div key={j}>
                <div style={{ position: 'absolute', left: `${x}mm`, top: `${y}mm`, width: `${cw}mm`, height: `${ch}mm`, overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', left: `-${SPEC.bleed}mm`, top: `-${SPEC.bleed}mm` }}>{content(j)}</div>
                </div>
              </div>
            );
          })}
          <GridMarks x0={x0} y0={y0} cw={cw} ch={ch} cols={cols} rows={Math.ceil(chunk.length / cols)} />
          <div style={{ position: 'absolute', left: '10mm', bottom: '5mm', fontSize: '6pt', color: '#777' }}>
            {EDITION.title} · {DECK[d.deck].plural} · {mirror ? 'backs (print on the reverse, flip on the long edge)' : 'faces'} · {EDITION.version}
          </div>
        </div>
      );
      pages.push(sheet(false, (j) => chunk[j]));
      pages.push(sheet(true, () => <CardBack deck={d.deck} />));
    }
  }
  return doc({ w: A4.w, h: A4.h, css: CARD_CSS, title: 'Cards, print and play' }, <>{pages}</>);
}

async function main() {
  if (only.length === 0) rmSync(OUT, { recursive: true, force: true });
  for (const d of ['pnp', 'press', 'press/cards', 'press/money']) mkdirSync(join(OUT, d), { recursive: true });
  const browser = await puppeteer.launch({ executablePath: CHROME, args: ['--no-sandbox', '--allow-file-access-from-files', '--font-render-hinting=none'] });
  try {
    if (want('cards')) {
      console.log('cards');
      await pdf(browser, cardSheets(), join(OUT, 'pnp/cards-a4.pdf'));
      if (!fast) {
        for (const d of decks()) {
          const dir = join(OUT, 'press/cards', d.deck);
          mkdirSync(dir, { recursive: true });
          await png(browser, CARD_CSS, <CardBack deck={d.deck} />, CARD.W, CARD.H, join(dir, `_back.png`));
          for (const it of d.items) await png(browser, CARD_CSS, it.face, CARD.W, CARD.H, join(dir, `${it.id}${it.copies > 1 ? `_x${it.copies}` : ''}.png`));
          console.log('   press/cards/' + d.deck, d.items.length, 'faces');
        }
      }
    }
    if (want('tokens')) {
      console.log('tokens and money');
      await pdf(browser, moneyDoc(), join(OUT, 'pnp/money-a4.pdf'));
      await pdf(browser, tokensDoc('pnp'), join(OUT, 'pnp/tokens-a4.pdf'));
      await pdf(browser, tokensDoc('press'), join(OUT, 'press/token-sheet.pdf'));
      if (!fast) for (const m of moneyFaces()) await png(browser, MONEY_CSS, m.face, m.w, m.h, join(OUT, 'press/money', `${m.id}_x${m.copies}.png`));
    }
    if (want('board')) {
      console.log('board');
      await pdf(browser, boardDoc(), join(OUT, 'press/board-457mm.pdf'));
      await pdf(browser, boardTiles(), join(OUT, 'pnp/board-a4-tiles.pdf'));
    }
    if (want('mats')) {
      console.log('mats, lookbook, reference');
      await pdf(browser, matsDoc(), join(OUT, 'pnp/player-mats-a4.pdf'));
      await pdf(browser, padDoc(), join(OUT, 'pnp/lookbook-pad-a5.pdf'));
      await pdf(browser, referenceDoc(), join(OUT, 'pnp/reference-a5.pdf'));
    }
    if (want('rules')) {
      console.log('rulebook');
      await pdf(browser, rulebookDoc(), join(OUT, 'pnp/rulebook-a5.pdf'));
    }
    if (want('box')) {
      console.log('box');
      await pdf(browser, boxDoc(), join(OUT, 'press/box-wrap.pdf'));
    }
  } finally {
    await browser.close();
  }
  writeFileSync(join(OUT, 'components.csv'), manifest());
  const low = lowResKeys();
  writeFileSync(join(OUT, 'art-needing-hires.txt'), low.join('\n') + '\n');
  console.log(`\ncomponents.csv written. ${low.length} art files are web resolution only (see art-needing-hires.txt).`);
}

main().catch((e) => { console.error(e); process.exit(1); });
