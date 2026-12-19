// What goes in the box, counted from the data. Feeds the rulebook and components.csv.
import { ROLES } from '../src/engine/data';
import { SPEC, PHYSICAL, DECK, HOUSE_COLOURS } from './physical';
import { decks } from './cards';
import { tokens } from './tokens';

export interface Row { part: string; qty: number; spec: string; file: string; notes?: string }

export function components(): Row[] {
  const rows: Row[] = [
    { part: 'Game board', qty: 1, spec: SPEC.board.name, file: 'press/board-457mm.pdf', notes: `${SPEC.bleed} mm bleed included` },
  ];
  for (const d of decks()) {
    const n = d.items.reduce((a, it) => a + it.copies, 0);
    rows.push({ part: `${DECK[d.deck].name} cards`, qty: n, spec: SPEC.card.name, file: `press/cards/${d.deck}/`, notes: `${d.items.length} faces, one shared back` });
  }
  const notes = PHYSICAL.money.reduce((a, m) => a + m.count, 0);
  rows.push({ part: 'Banknotes', qty: notes, spec: SPEC.mini.name, file: 'press/money/', notes: PHYSICAL.money.map((m) => `${m.count}× $${m.value}`).join(', ') });
  for (const t of tokens()) rows.push({ part: t.label, qty: t.count, spec: `${t.d} mm token`, file: 'press/token-sheet.pdf' });
  rows.push({ part: 'Player mats', qty: ROLES.length, spec: SPEC.mat.name, file: 'pnp/player-mats-a4.pdf', notes: ROLES.map((r) => r.title).join(', ') });
  rows.push({ part: 'Atelier reference cards', qty: 4, spec: 'A5, double-sided', file: 'pnp/reference-a5.pdf' });
  rows.push({ part: 'Lookbook pad', qty: 1, spec: 'A5, 50 sheets', file: 'pnp/lookbook-pad-a5.pdf' });
  rows.push({ part: 'Rulebook', qty: 1, spec: SPEC.rulebook.name, file: 'pnp/rulebook-a5.pdf' });
  rows.push({ part: 'Pawns', qty: 4, spec: 'stock wooden pawn, 16 × 25 mm', file: '—', notes: HOUSE_COLOURS.map((h) => `${h.name} ${h.hex}`).join(', ') });
  rows.push({ part: 'Dice', qty: PHYSICAL.dice, spec: 'stock 16 mm d6', file: '—' });
  rows.push({ part: 'Pencils', qty: 4, spec: 'stock golf pencil', file: '—' });
  rows.push({ part: 'Box', qty: 1, spec: SPEC.box.name, file: 'press/box-wrap.pdf', notes: "art only: lay it over the maker's own dieline" });
  return rows;
}

export function manifest(): string {
  const esc = (s: string) => `"${String(s).replace(/"/g, '""')}"`;
  return ['part,qty,spec,file,notes', ...components().map((r) => [r.part, r.qty, r.spec, r.file, r.notes ?? ''].map((x) => esc(String(x))).join(','))].join('\n') + '\n';
}
