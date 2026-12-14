// The online table: draws the game and passes taps to the engine. One device, passed around the table.
import * as E from "./engine.js";
import { VENUES, POWERS, cardVenue, cardPower, cardArt, animalArt } from "./data/game-data.js";

const SAVE = "wag_game_v1", NAMES = "wag_names_v1";
const app = document.getElementById("app"), say = document.getElementById("say");
const undoBtn = document.getElementById("undo"), newBtn = document.getElementById("new-game");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cap = (s) => s[0].toUpperCase() + s.slice(1);

let state = load(), history = [], ui = {}, error = "";

function load() { try { const s = JSON.parse(localStorage.getItem(SAVE)); return s && s.v === 1 ? s : null; } catch { return null; } }
function save() { try { state ? localStorage.setItem(SAVE, JSON.stringify(state)) : localStorage.removeItem(SAVE); } catch { /* private mode: play on without saving */ } }

// Run one engine action, keep an undo copy, then skip steps that have nothing to choose.
function act(fn) {
  const before = JSON.stringify(state);
  try {
    fn();
    autoSkip();
    history.push(before); if (history.length > 30) history.shift();
    error = ""; ui = {};
  } catch (e) {
    state = JSON.parse(before); error = e.message;
  }
  save(); render();
}
function autoSkip() {
  for (let guard = 0; guard < 20 && state.winner === null; guard++) {
    const k = state.step.kind;
    if (k === "power" && !E.playableNow(state).length) E.skipPower(state);
    else if (k === "cash" && !E.cashPairs(state).length) E.doneCashing(state);
    else break;
  }
}
undoBtn.onclick = () => { if (!history.length) return; state = JSON.parse(history.pop()); ui = {}; error = ""; save(); render(); };
newBtn.onclick = () => { if (confirm("Start a new game? This one will be lost.")) { state = null; history = []; save(); render(); } };

// ---------- bits of page ----------
const name = (i) => esc(state.players[i].name);
const cardImg = (n, cls = "") => `<img class="${cls}" src="${cardArt(n)}" alt="${esc(E.label(n))}">`;
const cardBtn = (n, data, extra = "") => `<button class="cardbtn" type="button" ${data}>${cardImg(n)}<span>${esc(cardPower(n).name)}${extra}</span></button>`;
const tok = (a, sm) => `<span class="tok${sm ? " sm" : ""}" title="${cap(a)} token"><img src="${animalArt(a)}" alt="${cap(a)} token"></span>`;
const btn = (label, data, cls = "") => `<button class="btn ${cls}" type="button" ${data}>${label}</button>`;
const stepNames = { power: "Step 1 of 5: Power", token: "Take a token", target: "Step 1 of 5: Power", react: "A power is aimed", clap_pick: "Clap Back",
  cash: "Step 2 of 5: Cash pairs", stage_left: "Stage Left Stage Right", before_draw: "Before the draw", draw: "Step 3 of 5: Draw",
  second_crack: "Step 3 of 5: Draw", warm_up: "Step 3 of 5: Draw", after_draw: "After the draw", stare_off: "Giggle Box", perform: "Step 4 of 5: Perform" };

function render() {
  undoBtn.hidden = !state || !history.length; newBtn.hidden = !state;
  if (!state) return renderSetup();
  if (state.winner !== null) return renderBow();
  const s = state, st = s.step;
  const head = `<div class="who washed ${({ CL: "", TR: "red", SS: "blue", CH: "green" })[s.turn?.drawn ? cardVenue(s.turn.drawn) : "CL"]}">${focusName()}</div>
    <div class="stepname">${stepNames[st.kind] || ""}</div>`;
  app.innerHTML = `<div class="table">
    <section class="panel stage" style="padding:18px 20px 20px">${head}${error ? `<p class="err">${esc(error)}</p>` : ""}${stage(s, st)}</section>
    <div class="side">${players(s)}${table(s)}${logBox(s)}</div></div>`;
  say.textContent = `${focusPlain()}. ${stepNames[st.kind] || ""}`;
}

// Whose decision it is right now (not always the player whose turn it is).
function focusIndex() {
  const s = state, st = s.step;
  if (st.kind === "react") return st.a.to;
  if (st.kind === "clap_pick") return st.a.from;
  if (st.kind === "stage_left") return st.order[st.at];
  return s.cur;
}
function focusName() {
  const s = state, i = focusIndex();
  if (["before_draw", "after_draw"].includes(s.step.kind)) return `Anyone, before ${name(s.cur)} goes on?`;
  if (s.step.kind === "stage_left") return `Pass to ${name(i)}`;
  return i === s.cur ? `${name(i)}'s turn` : `Over to ${name(i)}`;
}
function focusPlain() { const t = document.createElement("div"); t.innerHTML = focusName(); return t.textContent; }

function stage(s, st) {
  const me = s.players[s.cur];
  switch (st.kind) {
    case "power": {
      const ok = E.playableNow(s);
      const rows = ok.map((id) => { const p = POWERS.find((x) => x.id === id), n = me.hand.find((h) => cardPower(h.n).id === id).n;
        return `<div class="drawn" style="grid-template-columns:90px minmax(0,1fr);margin:10px 0">${cardImg(n)}<div><b>${p.name}</b><p style="margin:.2em 0 .6em">${esc(p.text)}</p>${btn(`Play ${p.name}`, `data-act="mine" data-id="${id}"`, "go")}</div></div>`; }).join("");
      return `<p class="ask">Play one power from your cards, if you like.</p>${rows}<div class="choices">${btn("No power this turn", `data-act="skip-power"`)}</div>`;
    }
    case "token": {
      const opts = st.any ? s.pool : [st.animal];
      return `<p class="ask">${st.why === "prop_master" ? "Take any token from the Pool. Then your turn ends." : "Take any token from the Pool."}</p>
        <div class="choices">${opts.map((a) => `<button class="tok" type="button" data-act="token" data-a="${a}" aria-label="Take the ${a} token"><img src="${animalArt(a)}" alt=""></button>`).join("")}</div>`;
    }
    case "target": {
      const verb = st.power === "pie" ? "take" : "send offstage";
      const others = s.players.map((p, i) => ({ p, i })).filter(({ p, i }) => i !== s.cur && p.hand.length);
      return `<p class="ask">Pick a card to ${verb}.</p>${others.map(({ p, i }) => `<h3>${esc(p.name)}</h3><div class="pickcards">${p.hand.map((h) => cardBtn(h.n, `data-act="target" data-p="${i}" data-n="${h.n}"`)).join("")}</div>`).join("")}`;
    }
    case "react": {
      const a = st.a, what = a.clapped ? `sends ${powerName(a.power)} back at you with Clap Back` : `is playing ${powerName(a.power)} on you`;
      const card = a.card ? ` It's aimed at your ${esc(E.label(a.card))}.` : "";
      return `<p class="ask">${name(a.to)}, ${name(a.from)} ${what}.${card}</p>
        <div class="choices">${st.canOvation ? btn("Standing Ovation: cancel it", `data-act="react" data-r="ovation"`, "go") : ""}
        ${st.canClap ? btn("Clap Back: send it back", `data-act="react" data-r="clap_back"`, "go") : ""}
        ${btn("Let it happen", `data-act="react" data-r="allow"`)}</div>`;
    }
    case "clap_pick": {
      const a = st.a, verb = a.power === "pie" ? "take" : "send offstage";
      return `<p class="ask">${name(a.from)}, pick one of ${name(a.to)}'s cards to ${verb}.</p>
        <div class="pickcards">${s.players[a.to].hand.map((h) => cardBtn(h.n, `data-act="clap-pick" data-n="${h.n}"`)).join("")}</div>`;
    }
    case "cash": {
      const pairs = E.cashPairs(s);
      return `<p class="ask">Swap each pair for a token. A pair is two cards with the same name. Wild Act pairs with anything.</p>
        <div class="choices pairs">${pairs.map(([x, y]) => btn(`<img src="${cardArt(x)}" alt=""><img src="${cardArt(y)}" alt=""> Cash ${esc(cardPower(x).name)} + ${esc(cardPower(y).name)}`, `data-act="cash" data-x="${x}" data-y="${y}"`, "go")).join("")}</div>
        <div class="choices">${btn("Done cashing", `data-act="done-cash"`)}</div>`;
    }
    case "before_draw":
      return `<p class="ask">Anyone can play Intermission now to skip ${name(s.cur)}'s turn.</p>
        <div class="choices">${E.intermissionHolders(s).map((i) => btn(`${name(i)} plays Intermission`, `data-act="intermission" data-p="${i}"`)).join("")}
        ${btn(`Nobody. ${name(s.cur)} draws`, `data-act="no-intermission"`, "go")}</div>`;
    case "draw":
      return `<p class="ask">Draw a card. Its colour says which stage you're on.</p>
        <div class="choices">${btn("Draw a card", `data-act="draw"`, "go")}${E.canWarmUp(s) ? btn("Play Warm-Up Act: draw two, perform one", `data-act="warm-up"`) : ""}</div>`;
    case "second_crack":
      return `<div class="drawn">${cardImg(s.turn.drawn)}<div><p class="ask">You drew ${esc(E.label(s.turn.drawn))}, for the ${VENUES[cardVenue(s.turn.drawn)].name}. Don't fancy it?</p>
        <div class="choices">${btn("Keep it", `data-act="second-crack" data-use="0"`, "go")}${btn("Play Second Crack: bin it, draw again", `data-act="second-crack" data-use="1"`)}</div></div></div>`;
    case "warm_up":
      return `<p class="ask">Pick the card to perform. The other goes to the bottom of the deck.</p>
        <div class="pickcards">${st.cards.map((n) => cardBtn(n, `data-act="warm-pick" data-n="${n}"`, `<br>${VENUES[cardVenue(n)].name}`)).join("")}</div>`;
    case "after_draw":
      return `<div class="drawn">${cardImg(s.turn.drawn)}<div><p class="ask">${name(s.cur)} drew a ${VENUES[cardVenue(s.turn.drawn)].name} card${s.turn.mime !== null ? " and will mime it" : ""}. Anyone playing a power?</p>
        <div class="choices">${E.afterDrawOptions(s).map((o) => btn(`${name(o.by)} plays ${powerName(o.power)}`, `data-act="after" data-p="${o.by}" data-id="${o.power}"`)).join("")}
        ${btn(`Nobody. ${name(s.cur)} performs`, `data-act="no-after"`, "go")}</div></div></div>`;
    case "stare_off":
      return `<p class="ask">Stare-off between ${name(s.cur)} and ${name(st.giggler)}. Whoever smiles or laughs first cracks.</p>
        <div class="choices">${btn(`${name(s.cur)} cracked first`, `data-act="stare" data-w="performer"`)}${btn(`${name(st.giggler)} cracked first`, `data-act="stare" data-w="giggler"`)}</div>`;
    case "stage_left": {
      const who = st.order[st.at];
      if (!ui.peek) return `<p class="ask">Pick one of your cards to pass left. Pass the device to ${name(who)}. Everyone else, look away.</p>
        <p style="font-size:15px;color:var(--soft)">${st.at + 1} of ${st.order.length}</p><div class="choices">${btn(`I'm ${name(who)}. Show my cards`, `data-act="peek"`, "go")}</div>`;
      return `<p class="ask">${name(who)}, pick the card you'll pass to ${name((who + 1) % s.players.length)}.</p>
        <div class="pickcards">${s.players[who].hand.map((h) => cardBtn(h.n, `data-act="sl-pick" data-n="${h.n}"`)).join("")}</div>`;
    }
    case "perform": return perform(s);
  }
  return "";
}

const powerName = (id) => POWERS.find((p) => p.id === id).name;

function perform(s) {
  const pr = s.turn.prompt, v = VENUES[pr.venue], mimed = s.turn.mime !== null, n = s.turn.drawn;
  const how = mimed ? `Act it as a silent charade (${name(s.turn.mime)} played Mime Time).` : v.you;
  // What the table may see, and what only the performer peeks at.
  let open = "", hidden = "", hiddenLabel = "";
  if (mimed) { hidden = `${esc(pr.lead)}<br>${esc(pr.text)}`; hiddenLabel = "Show what to act"; }
  else if (pr.venue === "CL") { open = esc(pr.lead); hidden = esc(pr.text); hiddenLabel = "Show the punchline"; }
  else if (pr.venue === "TR") { open = esc(pr.lead); hidden = esc(pr.text); hiddenLabel = "Show the answer"; }
  else if (pr.venue === "SS") { open = esc(pr.lead); hidden = esc(pr.text); hiddenLabel = "Show what to act"; }
  else { open = `${esc(pr.lead)}<br><b>${esc(pr.text)}</b>`; }
  const secret = hidden ? `<div class="secret" data-open="${!!ui.reveal}"><div class="text">${hidden}</div>
      ${btn(ui.reveal ? "Hide it" : hiddenLabel, `data-act="reveal"`, "small")} <span class="note">${pr.venue === "CL" || pr.venue === "TR" ? "Only the performer, until the reveal." : "Only the performer looks."}</span></div>` : "";
  const cands = E.bonusCandidates(s);
  let results;
  if (pr.venue === "CH" && !mimed) results = `<div class="choices">${btn("Done singing", `data-act="done-sing"`, "go")}</div>`;
  else if (pr.venue === "TR" && !mimed) results = `<p><b>Who got it right?</b> The right player with the fewest tokens wins the bonus card.</p>
      <div class="trivia">${cands.map((i) => `<label><input type="checkbox" data-right="${i}" ${ui.right?.includes(i) ? "checked" : ""}> ${name(i)}</label>`).join("")}</div>
      <div class="choices">${btn("Done", `data-act="trivia"`, "go")}</div>`;
  else results = `<p><b>Who got it first?</b> They win a bonus card.</p><div class="choices">${cands.map((i) => btn(name(i), `data-act="winner" data-p="${i}"`, "go")).join("")}${btn("Nobody got it", `data-act="winner" data-p=""`)}</div>`;
  return `<div class="drawn">${cardImg(n)}<div class="prompt" style="border-color:${v.colour}">
      <span class="tag" style="background:${v.colour};color:${v.ink}">${v.name}</span>
      <p style="margin:.6em 0 0;font-weight:700">${esc(how)}</p>${open ? `<div class="lead">${open}</div>` : ""}${secret}</div></div>
    ${results}
    <div class="quiet">${btn("Pass and draw again", `data-act="pass"`)}${btn("Refused: discard the card", `data-act="refuse"`)}</div>`;
}

function players(s) {
  return `<div class="players">${s.players.map((p, i) => `<div class="panel pl${i === s.cur ? " cur" : ""}">
    <div class="top"><span class="nm">${esc(p.name)}</span><span class="count">${p.tokens.length} of ${s.goal} tokens${p.skip ? ", misses next turn" : ""}</span></div>
    ${p.tokens.length ? `<div class="tokens" style="margin-top:6px">${p.tokens.map((a) => tok(a, true)).join("")}</div>` : ""}
    <div class="hand">${p.hand.length ? p.hand.map((h) => cardImg(h.n, h.lock === s.turnNo && i === s.cur ? "wait" : "")).join("") : `<span class="none">No cards yet</span>`}</div>
  </div>`).join("")}</div>`;
}

function table(s) {
  const top = s.discard[s.discard.length - 1];
  return `<div class="panel pool"><h3>The Pool</h3><div class="tokens">${s.pool.map((a) => tok(a)).join("") || "Empty"}</div></div>
    <div class="panel piles"><div><h3>Deck</h3>${s.deck.length} cards</div><div><h3>Discard pile</h3>${top ? cardImg(top) : "Empty"}</div></div>`;
}

function logBox(s) {
  return `<details class="panel log"><summary>What's happened</summary><ol reversed>${[...s.log].reverse().map((l) => `<li>${esc(l)}</li>`).join("")}</ol></details>`;
}

// ---------- setting up and the final bow ----------
function renderSetup() {
  let names; try { names = JSON.parse(localStorage.getItem(NAMES)) || []; } catch { names = []; }
  while (names.length < 4) names.push("");
  ui.names = ui.names || names.slice(0, 8);
  app.innerHTML = `<div class="setup">
    <h1 class="washed">Deal the crackers</h1>
    <p style="font-size:19px">Play on one phone, tablet or laptop and pass it round the table. Every card you hold is on show, just like the box game. Punchlines and quiz answers stay covered until the performer reveals them.</p>
    <form id="setup-form" class="panel" style="padding:16px 20px 20px">
      <h3>Who's playing?</h3>
      <p style="font-size:15px;color:var(--soft);margin:.2em 0 0">3 to 8 players, in seating order. The funniest face goes first.</p>
      <div class="names">${ui.names.map((n, i) => `<label>${i + 1}. <input name="p" value="${esc(n)}" maxlength="18" autocomplete="off" aria-label="Player ${i + 1}"></label>`).join("")}</div>
      <div class="row">${ui.names.length < 8 ? btn("Add a player", `data-act="add-player"`) : ""}${ui.names.length > 3 ? btn("Remove the last player", `data-act="remove-player"`) : ""}</div>
      ${error ? `<p class="err">${esc(error)}</p>` : ""}
      <div class="row" style="margin-top:18px"><button class="btn go" type="submit">Start the game</button></div>
    </form>
  </div>`;
  say.textContent = "Set up a new game";
}

function renderBow() {
  const s = state, w = s.players[s.winner];
  app.innerHTML = `<div class="panel bow"><h2 class="washed">${esc(w.name)} takes the final bow!</h2>
    <div class="tokens" style="justify-content:center;margin:14px 0">${w.tokens.map((a) => tok(a)).join("")}</div>
    <img src="${animalArt(w.tokens[w.tokens.length - 1] || "kookaburra")}" alt="">
    <p>${s.turnNo} turns. ${s.players.map((p) => `${esc(p.name)}: ${p.tokens.length}`).join(", ")}.</p>
    <div class="row" style="justify-content:center">${btn("Play again with the same players", `data-act="again"`, "go")}${btn("New players", `data-act="fresh"`)}</div></div>`;
  say.textContent = `${w.name} wins`;
}

function readNames() {
  return [...app.querySelectorAll("input[name=p]")].map((x) => x.value.trim());
}

// ---------- taps ----------
app.addEventListener("submit", (e) => {
  e.preventDefault();
  const names = readNames().filter(Boolean);
  if (names.length < 3) { error = "Add at least 3 players."; ui.names = readNames(); return render(); }
  if (new Set(names.map((n) => n.toLowerCase())).size !== names.length) { error = "Give everyone a different name."; ui.names = readNames(); return render(); }
  try { localStorage.setItem(NAMES, JSON.stringify(names)); } catch { /* fine */ }
  state = E.newGame(names); history = []; ui = {}; error = ""; autoSkip(); save(); render();
});

app.addEventListener("change", (e) => {
  const r = e.target.closest("[data-right]");
  if (r) { const i = +r.dataset.right; ui.right = ui.right || []; ui.right = r.checked ? [...new Set([...ui.right, i])] : ui.right.filter((x) => x !== i); }
});

app.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const d = b.dataset, s = state;
  switch (d.act) {
    case "add-player": ui.names = [...readNames(), ""]; return render();
    case "remove-player": ui.names = readNames().slice(0, -1); return render();
    case "again": { const names = s.players.map((p) => p.name); state = E.newGame(names); history = []; ui = {}; autoSkip(); save(); return render(); }
    case "fresh": state = null; history = []; ui = {}; save(); return render();
    case "reveal": ui.reveal = !ui.reveal; return render();
    case "peek": ui.peek = true; return render();
    case "mine": return act(() => E.playMine(s, d.id));
    case "skip-power": return act(() => E.skipPower(s));
    case "token": return act(() => E.takeToken(s, d.a));
    case "target": return act(() => E.chooseTarget(s, +d.p, +d.n));
    case "react": return act(() => E.react(s, d.r));
    case "clap-pick": return act(() => E.clapPick(s, +d.n));
    case "cash": return act(() => E.cash(s, +d.x, +d.y));
    case "done-cash": return act(() => E.doneCashing(s));
    case "intermission": return act(() => E.playIntermission(s, +d.p));
    case "no-intermission": return act(() => E.noIntermission(s));
    case "draw": return act(() => E.draw(s));
    case "warm-up": return act(() => E.warmUp(s));
    case "second-crack": return act(() => E.secondCrack(s, d.use === "1"));
    case "warm-pick": return act(() => E.warmUpPick(s, +d.n));
    case "after": return act(() => E.playAfterDraw(s, +d.p, d.id));
    case "no-after": return act(() => E.noAfterDraw(s));
    case "stare": return act(() => E.stareOff(s, d.w));
    case "sl-pick": return act(() => E.stageLeftPick(s, +d.n));
    case "winner": return act(() => E.performed(s, { winner: d.p === "" ? null : +d.p }));
    case "trivia": { const right = ui.right || []; return act(() => E.performed(s, { right })); }
    case "done-sing": return act(() => E.performed(s, {}));
    case "pass": return act(() => E.passPrompt(s));
    case "refuse": return act(() => E.refused(s));
  }
});

if (state) autoSkip();
render();
