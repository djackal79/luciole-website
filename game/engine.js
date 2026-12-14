// Wisecrackers and Galahs! one-device game engine, playtest rules of 13/12/2026.
// Pure game logic: every action takes the state, changes it, and leaves `state.step` saying what comes next.
// The page (play.js) draws the state and calls these actions. Cards are numbered 1 to 52 and are their own ids.
import { VENUE_ORDER, POWERS, cardVenue, cardPower, tokenGoal } from "./data/game-data.js";
import { PROMPT_CARDS } from "./data/prompts.js";

export const ANIMALS = POWERS.map((p) => p.animal);
const pw = (id) => POWERS.find((p) => p.id === id);

export function shuffle(a, rnd = Math.random) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function venuePrompts(venue) {
  const side = venue === "CL" || venue === "CH" ? "A" : "B";
  return PROMPT_CARDS[side].flatMap((c) => c[venue]);
}

// ---------- setting up ----------
export function newGame(names, rnd = Math.random) {
  if (names.length < 3 || names.length > 8) throw new Error("3 to 8 players");
  const A = shuffle([...PROMPT_CARDS.A], rnd), B = shuffle([...PROMPT_CARDS.B], rnd);
  const players = names.map((name, i) => ({
    name, tokens: [], hand: [], skip: 0,
    prompts: { CL: [...A[i].CL], CH: [...A[i].CH], SS: [...B[i].SS], TR: [...B[i].TR] },
    next: { CL: 0, TR: 0, SS: 0, CH: 0 },
  }));
  const spares = { CL: [], TR: [], SS: [], CH: [] };
  for (const c of A.slice(names.length)) { spares.CL.push(...c.CL); spares.CH.push(...c.CH); }
  for (const c of B.slice(names.length)) { spares.SS.push(...c.SS); spares.TR.push(...c.TR); }
  const state = {
    v: 1, players, goal: tokenGoal(names.length),
    deck: shuffle(Array.from({ length: 52 }, (_, i) => i + 1), rnd), discard: [],
    pool: [...ANIMALS], spares, cur: names.length - 1, turnNo: 0, turn: null, step: null, log: [], winner: null,
  };
  log(state, `New game for ${names.length} players. First to ${state.goal} tokens wins.`);
  startTurn(state, 0, rnd);
  return state;
}

export function log(state, text) {
  state.log.push(text);
  if (state.log.length > 60) state.log.shift();
}

const name = (s, i) => s.players[i].name;
const left = (s, i) => (i + 1) % s.players.length;
const holds = (s, i, id) => s.players[i].hand.some((h) => cardPower(h.n).id === id);
const othersHolding = (s, id) => s.players.map((_, i) => i).filter((i) => i !== s.cur && holds(s, i, id));

function removeFromHand(s, i, n) {
  const hand = s.players[i].hand, k = hand.findIndex((h) => h.n === n);
  if (k < 0) throw new Error(`${name(s, i)} doesn't hold card ${n}`);
  return hand.splice(k, 1)[0];
}
function spendPower(s, i, id) { // play a power: its card goes on the discard pile
  const h = s.players[i].hand.find((x) => cardPower(x.n).id === id);
  if (!h) throw new Error(`${name(s, i)} doesn't hold ${pw(id).name}`);
  removeFromHand(s, i, h.n);
  s.discard.push(h.n);
}

export function drawCard(s, rnd = Math.random) {
  if (!s.deck.length && s.discard.length) {
    s.deck = shuffle(s.discard, rnd); s.discard = [];
    log(s, "The deck ran out, so the discard pile was shuffled into a new deck.");
  }
  return s.deck.length ? s.deck.pop() : null;
}

function giveToken(s, i, animal) {
  const k = s.pool.indexOf(animal);
  if (k < 0) throw new Error("That token isn't in the Pool");
  s.pool.splice(k, 1);
  s.players[i].tokens.push(animal);
  if (s.players[i].tokens.length >= s.goal && s.winner === null) {
    s.winner = i; s.step = { kind: "gameover" };
    log(s, `${name(s, i)} has ${s.goal} tokens and takes the final bow!`);
  }
}

export function isBehind(s, i) {
  const counts = s.players.map((p) => p.tokens.length), me = counts[i];
  return Math.min(...counts) === me && Math.max(...counts) > me;
}

// ---------- the turn ----------
function startTurn(s, i, rnd) {
  s.cur = i; s.turnNo++;
  s.turn = { powerUsed: false, drawn: null, prompt: null, mime: null };
  const p = s.players[i];
  if (p.skip > 0) {
    p.skip--;
    log(s, `${p.name} misses this turn (Clap Back on Intermission).`);
    return startTurn(s, left(s, i), rnd);
  }
  s.step = { kind: "power" };
}

function endTurn(s, rnd = Math.random) {
  if (s.winner !== null) return;
  startTurn(s, left(s, s.cur), rnd);
}

// Which of the current player's cards can they play in step 1?
export function playableNow(s) {
  if (s.step?.kind !== "power" || s.turn.powerUsed) return [];
  const i = s.cur, out = new Set();
  const anyoneElseHasCards = s.players.some((p, j) => j !== i && p.hand.length);
  for (const h of s.players[i].hand) {
    const id = cardPower(h.n).id;
    if (id === "prop_master" && isBehind(s, i)) out.add(id);
    if (id === "swoop" && s.discard.length) out.add(id);
    if ((id === "pie" || id === "hook") && anyoneElseHasCards) out.add(id);
    if (id === "stage_left" && s.players.some((p) => p.hand.length > (p === s.players[i] ? 1 : 0))) out.add(id);
  }
  return [...out];
}

export function skipPower(s) { need(s, "power"); s.step = { kind: "cash" }; }

export function playMine(s, id, rnd = Math.random) {
  need(s, "power");
  if (!playableNow(s).includes(id)) throw new Error("That power can't be played now");
  const i = s.cur;
  spendPower(s, i, id); s.turn.powerUsed = true;
  if (id === "prop_master") { s.step = { kind: "token", why: "prop_master", any: true }; log(s, `${name(s, i)} plays Prop Master.`); return; }
  if (id === "swoop") {
    const n = s.discard.pop();
    s.players[i].hand.push({ n, lock: s.turnNo });
    log(s, `${name(s, i)} plays Swoop and takes ${label(n)} off the discard pile.`);
    s.step = { kind: "cash" }; return;
  }
  if (id === "pie" || id === "hook") { s.step = { kind: "target", power: id }; log(s, `${name(s, i)} plays ${pw(id).name}.`); return; }
  if (id === "stage_left") {
    const order = []; for (let k = 0, j = i; k < s.players.length; k++, j = left(s, j)) if (s.players[j].hand.length) order.push(j);
    s.step = { kind: "stage_left", order, at: 0, picks: {} };
    log(s, `${name(s, i)} plays Stage Left Stage Right. Everyone passes a card to the left.`);
  }
}

// Prop Master's token (any token) and a cashed pair's token both come through here.
export function takeToken(s, animal) {
  need(s, "token");
  const st = s.step, i = s.cur;
  if (!st.any && st.animal !== animal) throw new Error("Take that power's animal token");
  giveToken(s, i, animal);
  log(s, `${name(s, i)} takes the ${animal} token.`);
  if (s.winner !== null) return;
  if (st.why === "prop_master") return endTurn(s);
  s.step = { kind: "cash" };
}

export const label = (n) => `${cardPower(n).name} (${({ CL: "gold", TR: "red", SS: "blue", CH: "green" })[cardVenue(n)]})`;

// Pick the victim's card for Pie in the Face or Stage Hook.
export function chooseTarget(s, victim, n) {
  need(s, "target");
  if (victim === s.cur || !s.players[victim].hand.some((h) => h.n === n)) throw new Error("Pick another player's card");
  const power = s.step.power;
  log(s, `${name(s, s.cur)} aims ${pw(power).name} at ${name(s, victim)}'s ${label(n)}.`);
  aim(s, { power, from: s.cur, to: victim, card: n, back: "cash" });
}

// ---------- powers aimed at someone, and their answers ----------
// a = { power, from, to, card?, back }. `back` says where the turn goes once the power is settled.
function aim(s, a) {
  const canOvation = holds(s, a.to, "ovation");
  const canClap = holds(s, a.to, "clap_back") && !["mime", "giggle"].includes(a.power) && !a.clapped;
  if (canOvation || canClap) { s.step = { kind: "react", a, canOvation, canClap }; return; }
  land(s, a);
}

export function react(s, answer) {
  need(s, "react");
  const { a, canOvation, canClap } = s.step;
  if (answer === "ovation" && canOvation) {
    spendPower(s, a.to, "ovation");
    log(s, `${name(s, a.to)} plays Standing Ovation. ${a.clapped ? "The Clap Back" : pw(a.power).name} is cancelled.`);
    return settle(s, a, "cancelled");
  }
  if (answer === "clap_back" && canClap) {
    spendPower(s, a.to, "clap_back");
    log(s, `${name(s, a.to)} plays Clap Back and sends ${pw(a.power).name} back at ${name(s, a.from)}.`);
    return aim(s, { ...a, from: a.to, to: a.from, clapped: true, origin: a.from });
  }
  if (answer !== "allow") throw new Error("Unknown answer");
  land(s, a);
}

function land(s, a) {
  const { power } = a;
  if (power === "intermission") {
    if (a.clapped) { s.players[a.to].skip++; log(s, `${name(s, a.to)} will miss their next turn.`); return settle(s, a, "reversed"); }
    log(s, `${name(s, a.to)}'s turn is skipped.`); return settle(s, a, "landed");
  }
  if (power === "mime") { s.turn.mime = a.from; log(s, `${name(s, a.to)} must act it out as a silent charade.`); return settle(s, a, "landed"); }
  if (power === "giggle") { s.step = { kind: "stare_off", giggler: a.from }; return; }
  if (!a.clapped) {
    if (power === "pie") {
      removeFromHand(s, a.to, a.card);
      s.players[a.from].hand.push({ n: a.card, lock: a.from === s.cur ? s.turnNo : null });
      log(s, `${name(s, a.from)} takes ${name(s, a.to)}'s ${label(a.card)}.`);
    } else {
      removeFromHand(s, a.to, a.card); s.discard.push(a.card);
      log(s, `${name(s, a.to)} discards ${label(a.card)}.`);
    }
    return settle(s, a, "landed");
  }
  // Clap Back on Pie in the Face or Stage Hook: the clapper picks one of the original player's cards.
  if (!s.players[a.to].hand.length) { log(s, `${name(s, a.to)} has no cards, so nothing happens.`); return settle(s, a, "reversed"); }
  s.step = { kind: "clap_pick", a };
}

export function clapPick(s, n) {
  need(s, "clap_pick");
  const { a } = s.step;
  removeFromHand(s, a.to, n);
  if (a.power === "pie") { s.players[a.from].hand.push({ n, lock: null }); log(s, `${name(s, a.from)} takes ${name(s, a.to)}'s ${label(n)}.`); }
  else { s.discard.push(n); log(s, `${name(s, a.to)} discards ${label(n)}.`); }
  settle(s, a, "reversed");
}

function settle(s, a, outcome) {
  if (a.back === "cash") { s.step = { kind: "cash" }; return; }
  if (a.back === "before_draw") {
    if (outcome === "landed") return endTurn(s);
    return toBeforeDraw(s);
  }
  if (a.back === "after_draw") return toAfterDraw(s);
}

// ---------- step 2: cash pairs ----------
export function canCash(s, n1, n2) {
  if (n1 === n2) return false;
  const hand = s.players[s.cur].hand, h1 = hand.find((h) => h.n === n1), h2 = hand.find((h) => h.n === n2);
  if (!h1 || !h2 || h1.lock === s.turnNo || h2.lock === s.turnNo) return false;
  const p1 = cardPower(n1).id, p2 = cardPower(n2).id;
  return p1 === p2 || p1 === "wild" || p2 === "wild";
}

export function cashPairs(s) { // every cashable pair in the current hand, for hints
  const hand = s.players[s.cur].hand, out = [];
  for (let x = 0; x < hand.length; x++) for (let y = x + 1; y < hand.length; y++) if (canCash(s, hand[x].n, hand[y].n)) out.push([hand[x].n, hand[y].n]);
  return out;
}

export function cash(s, n1, n2) {
  need(s, "cash");
  if (!canCash(s, n1, n2)) throw new Error("Those two cards aren't a pair you can cash now");
  const i = s.cur;
  removeFromHand(s, i, n1); removeFromHand(s, i, n2); s.discard.push(n1, n2);
  const p1 = cardPower(n1), p2 = cardPower(n2), wild = p1.id === "wild" || p2.id === "wild";
  const animal = wild ? null : p1.animal;
  log(s, `${name(s, i)} cashes ${label(n1)} and ${label(n2)}.`);
  if (!wild && s.pool.includes(animal)) { s.step = { kind: "token", why: "cash", any: false, animal }; return takeToken(s, animal); }
  s.step = { kind: "token", why: "cash", any: true };
}

export function doneCashing(s) { need(s, "cash"); toBeforeDraw(s); }

// ---------- before the draw: Intermission ----------
export const intermissionHolders = (s) => othersHolding(s, "intermission");
function toBeforeDraw(s) { s.step = intermissionHolders(s).length ? { kind: "before_draw" } : { kind: "draw" }; }
export function playIntermission(s, by) {
  need(s, "before_draw");
  if (!intermissionHolders(s).includes(by)) throw new Error("They don't hold Intermission");
  spendPower(s, by, "intermission");
  log(s, `${name(s, by)} plays Intermission on ${name(s, s.cur)}.`);
  aim(s, { power: "intermission", from: by, to: s.cur, back: "before_draw" });
}
export function noIntermission(s) { need(s, "before_draw"); s.step = { kind: "draw" }; }

// ---------- step 3: draw ----------
export const canWarmUp = (s) => !s.turn.powerUsed && holds(s, s.cur, "warm_up") && s.deck.length + s.discard.length >= 2;
export const canSecondCrack = (s) => !s.turn.powerUsed && holds(s, s.cur, "second_crack");

export function draw(s, rnd = Math.random) {
  need(s, "draw");
  const n = drawCard(s, rnd);
  if (n === null) { log(s, `No cards left to draw, so ${name(s, s.cur)}'s turn ends.`); return endTurn(s, rnd); }
  s.turn.drawn = n;
  log(s, `${name(s, s.cur)} draws ${label(n)}.`);
  if (canSecondCrack(s)) { s.step = { kind: "second_crack" }; return; }
  toAfterDraw(s);
}

export function secondCrack(s, use, rnd = Math.random) {
  need(s, "second_crack");
  if (use) {
    spendPower(s, s.cur, "second_crack"); s.turn.powerUsed = true;
    s.discard.push(s.turn.drawn);
    log(s, `${name(s, s.cur)} plays Second Crack and bins ${label(s.turn.drawn)}.`);
    const n = drawCard(s, rnd);
    if (n === null) { s.turn.drawn = null; log(s, "No cards left to draw."); return endTurn(s, rnd); }
    s.turn.drawn = n; log(s, `${name(s, s.cur)} draws ${label(n)}.`);
  }
  toAfterDraw(s);
}

export function warmUp(s, rnd = Math.random) {
  need(s, "draw");
  if (!canWarmUp(s)) throw new Error("Warm-Up Act can't be played now");
  spendPower(s, s.cur, "warm_up"); s.turn.powerUsed = true;
  const a = drawCard(s, rnd), b = drawCard(s, rnd);
  log(s, `${name(s, s.cur)} plays Warm-Up Act and draws ${label(a)} and ${label(b)}.`);
  s.step = { kind: "warm_up", cards: [a, b] };
}

export function warmUpPick(s, keep) {
  need(s, "warm_up");
  const [a, b] = s.step.cards;
  if (keep !== a && keep !== b) throw new Error("Pick one of the two cards");
  const bury = keep === a ? b : a;
  s.deck.unshift(bury);
  s.turn.drawn = keep;
  log(s, `${name(s, s.cur)} performs ${label(keep)} and buries the other card.`);
  toAfterDraw(s);
}

// ---------- after the draw: Mime Time and Giggle Box ----------
export function afterDrawOptions(s) {
  const v = cardVenue(s.turn.drawn), out = [];
  for (const i of othersHolding(s, "giggle")) out.push({ by: i, power: "giggle" });
  if ((v === "CL" || v === "CH") && s.turn.mime === null) for (const i of othersHolding(s, "mime")) out.push({ by: i, power: "mime" });
  return out;
}
function toAfterDraw(s) { s.step = afterDrawOptions(s).length ? { kind: "after_draw" } : toPerform(s); }
export function playAfterDraw(s, by, power) {
  need(s, "after_draw");
  if (!afterDrawOptions(s).some((o) => o.by === by && o.power === power)) throw new Error("That can't be played now");
  spendPower(s, by, power);
  log(s, `${name(s, by)} plays ${pw(power).name} on ${name(s, s.cur)}.`);
  aim(s, { power, from: by, to: s.cur, back: "after_draw" });
}
export function noAfterDraw(s) { need(s, "after_draw"); s.step = toPerform(s); }

export function stareOff(s, whoCracked) { // "performer" or "giggler"
  need(s, "stare_off");
  const g = s.step.giggler;
  if (whoCracked === "performer") {
    s.players[g].hand.push({ n: s.turn.drawn, lock: null });
    log(s, `${name(s, s.cur)} cracks first. ${name(s, g)} takes ${label(s.turn.drawn)}, and the turn ends.`);
    s.turn.drawn = null;
    return endTurn(s);
  }
  log(s, `${name(s, g)} cracks first. Nothing happens.`);
  toAfterDraw(s);
}

// ---------- step 4: perform ----------
function toPerform(s) {
  const venue = cardVenue(s.turn.drawn), p = s.players[s.cur];
  if (p.next[venue] >= p.prompts[venue].length) {
    if (!s.spares[venue].length) { s.spares[venue] = shuffle([...venuePrompts(venue)]); log(s, `Out of spare ${venue} prompts, so they come round again.`); }
    p.prompts[venue].push(s.spares[venue].shift());
  }
  s.turn.prompt = { venue, ...p.prompts[venue][p.next[venue]] };
  p.next[venue]++;
  return { kind: "perform" };
}

// Who may win the bonus card: everyone but the performer, and not the Mime Time player.
export const bonusCandidates = (s) => s.players.map((_, i) => i).filter((i) => i !== s.cur && i !== s.turn.mime);

function giveBonus(s, i, rnd) {
  const n = drawCard(s, rnd);
  if (n === null) { log(s, `${name(s, i)} wins a bonus card, but there are none left.`); return; }
  s.players[i].hand.push({ n, lock: null });
  log(s, `${name(s, i)} wins a bonus card: ${label(n)}.`);
}

// winner: a player index, or null for nobody. For the Trivia Room pass `right`, the list of players who got it right.
export function performed(s, { winner = null, right = null } = {}, rnd = Math.random) {
  need(s, "perform");
  const v = s.turn.prompt.venue, mimed = s.turn.mime !== null;
  if (v === "TR" && !mimed && right) winner = triviaWinner(s, right);
  if (v === "CH" && !mimed) winner = null;
  if (winner !== null) {
    if (!bonusCandidates(s).includes(winner)) throw new Error("They can't win this bonus card");
    giveBonus(s, winner, rnd);
  } else log(s, v === "CH" && !mimed ? `${name(s, s.cur)} sings. Lovely.` : "Nobody wins the bonus card.");
  keepDrawn(s);
}

export function triviaWinner(s, right) {
  const ok = right.filter((i) => bonusCandidates(s).includes(i));
  if (!ok.length) return null;
  const dist = (i) => (i - s.cur + s.players.length) % s.players.length; // 1 = your left
  ok.sort((x, y) => s.players[x].tokens.length - s.players[y].tokens.length || s.players[x].hand.length - s.players[y].hand.length || dist(x) - dist(y));
  return ok[0];
}

export function passPrompt(s, rnd = Math.random) { // can't face it: discard the card and draw again
  need(s, "perform");
  s.discard.push(s.turn.drawn);
  log(s, `${name(s, s.cur)} passes and draws again.`);
  s.turn.mime = null; s.turn.drawn = null;
  const n = drawCard(s, rnd);
  if (n === null) { log(s, "No cards left to draw."); return endTurn(s, rnd); }
  s.turn.drawn = n; log(s, `${name(s, s.cur)} draws ${label(n)}.`);
  toAfterDraw(s);
}

export function refused(s) {
  need(s, "perform");
  s.discard.push(s.turn.drawn);
  log(s, `${name(s, s.cur)} refuses, so the card is discarded.`);
  s.turn.drawn = null;
  endTurn(s);
}

// step 5: keep the card you drew
function keepDrawn(s) {
  s.players[s.cur].hand.push({ n: s.turn.drawn, lock: null });
  s.turn.drawn = null;
  endTurn(s);
}

// ---------- Stage Left Stage Right ----------
export function stageLeftPick(s, n) {
  need(s, "stage_left");
  const st = s.step, who = st.order[st.at];
  if (!s.players[who].hand.some((h) => h.n === n)) throw new Error("Pick one of your own cards");
  st.picks[who] = n; st.at++;
  if (st.at < st.order.length) return;
  for (const [from, card] of Object.entries(st.picks)) { const h = removeFromHand(s, +from, card); s.players[left(s, +from)].hand.push({ n: h.n, lock: null }); }
  log(s, "Everyone passes a card to their left.");
  s.step = { kind: "cash" };
}

function need(s, kind) {
  if (s.winner !== null) throw new Error("The game is over");
  if (s.step?.kind !== kind) throw new Error(`Not now (waiting on ${s.step?.kind})`);
}

// Every card is somewhere, exactly once. Used by the tests.
export function cardsAccounted(s) {
  const all = [...s.deck, ...s.discard, ...s.players.flatMap((p) => p.hand.map((h) => h.n))];
  if (s.turn?.drawn) all.push(s.turn.drawn);
  if (s.step?.kind === "warm_up") all.push(...s.step.cards);
  return all.length === 52 && new Set(all).size === 52;
}
