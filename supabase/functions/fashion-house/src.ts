// Source for the `fashion-house` edge function. Bundled into index.ts by
// fashion-house/scripts/build-function.mjs so the engine is the exact same
// code the browser runs.
//
// Every request is JSON: { op, room?, token?, name?, role?, action? }.
// A seat's secret token is returned once, on create/join; only its SHA-256
// hash is stored. Clients are told about changes by a Realtime broadcast that
// carries only the new version number, then fetch the state from here, so a
// forged broadcast cannot change what anyone sees.

import { createClient } from 'npm:@supabase/supabase-js@2';
import { createLobby, addPlayer, setRole, startGame, applyAction, RuleError } from '../../../fashion-house/src/engine/engine';
import { ROLES } from '../../../fashion-house/src/engine/data';
import type { GameState, Action } from '../../../fashion-house/src/engine/types';

declare const Deno: { env: { get(k: string): string | undefined }; serve(h: (r: Request) => Response | Promise<Response>): void };

const URL_ = Deno.env.get('SUPABASE_URL')!;
const KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const db = createClient(URL_, KEY, { auth: { persistSession: false } });

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

class HttpError extends Error { constructor(public status: number, msg: string) { super(msg); } }

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
function code(): string {
  const b = crypto.getRandomValues(new Uint8Array(5));
  return [...b].map((x) => LETTERS[x % LETTERS.length]).join('');
}
function token(): string {
  const b = crypto.getRandomValues(new Uint8Array(24));
  return btoa(String.fromCharCode(...b)).replace(/[+/=]/g, (c) => ({ '+': '-', '/': '_', '=': '' }[c]!));
}
async function hash(t: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
  return [...new Uint8Array(d)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
function roleOf(r: unknown) {
  const id = String(r ?? '');
  if (!ROLES.some((x) => x.id === id)) throw new HttpError(400, 'Choose a role.');
  return id as GameState['players'][0]['role'];
}
function roomCode(r: unknown): string {
  const c = String(r ?? '').toUpperCase().trim();
  if (!/^[A-Z]{5}$/.test(c)) throw new HttpError(400, 'Room codes are five letters.');
  return c;
}

async function load(room: string) {
  const { data, error } = await db.from('fh_rooms').select('state, version').eq('code', room).maybeSingle();
  if (data && (data.state as GameState).v !== 3) throw new HttpError(410, 'This room was opened before the three-season update. Start a new room.');
  if (error) throw error;
  if (!data) throw new HttpError(404, 'No room with that code.');
  return data as { state: GameState; version: number };
}

async function seatFor(room: string, t: unknown): Promise<string> {
  if (typeof t !== 'string' || t.length < 20) throw new HttpError(401, 'Missing seat token.');
  const { data, error } = await db.from('fh_seats').select('seat').eq('room', room).eq('token_hash', await hash(t)).maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError(403, 'That seat token is not valid for this room.');
  return data.seat as string;
}

async function notify(room: string, version: number) {
  try {
    await fetch(`${URL_}/realtime/v1/api/broadcast`, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ topic: `fh:${room}`, event: 'v', payload: { version } }] }),
    });
  } catch { /* clients also poll */ }
}

/** Load, change, save with an optimistic version check; retry on a race. */
async function mutate(room: string, fn: (s: GameState) => GameState) {
  for (let i = 0; i < 4; i++) {
    const cur = await load(room);
    const next = fn(cur.state);
    const { data, error } = await db.from('fh_rooms')
      .update({ state: next, version: cur.version + 1, updated_at: new Date().toISOString() })
      .eq('code', room).eq('version', cur.version).select('version');
    if (error) throw error;
    if (data && data.length) {
      await notify(room, cur.version + 1);
      return { state: next, version: cur.version + 1 };
    }
  }
  throw new HttpError(409, 'The table is busy. Try again.');
}

// The marketing site's news list. Bots fill the hidden "company" field and are
// told it worked; each address is stored once; ten signups per IP per hour.
const EMAIL = /^[^\s@<>"]{1,64}@[^\s@<>"]{1,190}\.[^\s@<>"]{2,24}$/;
async function waitlist(b: Record<string, unknown>, ip: string) {
  const fr = b.lang === 'fr';
  if (typeof b.company === 'string' && b.company.trim()) return { ok: true };
  const email = String(b.email ?? '').trim().toLowerCase();
  if (email.length > 254 || !EMAIL.test(email)) throw new HttpError(400, fr ? 'Cette adresse e-mail semble incomplète.' : 'That email address looks incomplete.');
  const ipHash = await hash('fh-waitlist:' + ip);
  const since = new Date(Date.now() - 3600_000).toISOString();
  const { count } = await db.from('fh_waitlist').select('email', { count: 'exact', head: true }).eq('ip_hash', ipHash).gte('created_at', since);
  if ((count ?? 0) >= 10) throw new HttpError(429, fr ? 'Trop d’essais. Patientez un peu et réessayez.' : 'Too many tries. Please wait a little and try again.');
  const { error } = await db.from('fh_waitlist').insert({ email, lang: fr ? 'fr' : 'en', ip_hash: ipHash });
  if (error?.code === '23505') return { ok: true, already: true };
  if (error) throw error;
  return { ok: true };
}

async function handle(b: Record<string, unknown>, ip = '') {
  const now = Date.now();
  switch (b.op) {
    case 'create': {
      const role = roleOf(b.role);
      let state = addPlayer(createLobby(crypto.getRandomValues(new Uint32Array(1))[0]), { name: String(b.name ?? ''), role });
      for (let i = 0; i < 5; i++) {
        const room = code();
        const { error } = await db.from('fh_rooms').insert({ code: room, state });
        if (error?.code === '23505') continue;
        if (error) throw error;
        const t = token();
        const { error: e2 } = await db.from('fh_seats').insert({ room, seat: 'p0', token_hash: await hash(t) });
        if (e2) throw e2;
        return { room, seat: 'p0', token: t, state, version: 1 };
      }
      throw new HttpError(500, 'Could not find a free room code.');
    }
    case 'join': {
      const room = roomCode(b.room);
      const role = roleOf(b.role);
      let seat = '';
      const r = await mutate(room, (s) => {
        const next = addPlayer(s, { name: String(b.name ?? ''), role });
        seat = next.players[next.players.length - 1].id;
        return next;
      });
      const t = token();
      const { error } = await db.from('fh_seats').insert({ room, seat, token_hash: await hash(t) });
      if (error) throw error;
      return { room, seat, token: t, ...r };
    }
    case 'resume': {
      const room = roomCode(b.room);
      const seat = await seatFor(room, b.token);
      return { room, seat, ...(await load(room)) };
    }
    case 'state': {
      const room = roomCode(b.room);
      return { room, ...(await load(room)) };
    }
    case 'setRole': {
      const room = roomCode(b.room);
      const seat = await seatFor(room, b.token);
      return { room, seat, ...(await mutate(room, (s) => setRole(s, seat, roleOf(b.role)))) };
    }
    case 'start': {
      const room = roomCode(b.room);
      const seat = await seatFor(room, b.token);
      if (seat !== 'p0') throw new HttpError(403, 'Only the host can open the show.');
      return { room, seat, ...(await mutate(room, (s) => {
        if (s.players.length < 2) throw new RuleError('Online games need at least two houses.');
        return startGame(s, now);
      })) };
    }
    case 'act': {
      const room = roomCode(b.room);
      const seat = await seatFor(room, b.token);
      const action = b.action as Action;
      if (!action || typeof action !== 'object' || typeof action.type !== 'string') throw new HttpError(400, 'Missing action.');
      return { room, seat, ...(await mutate(room, (s) => applyAction(s, seat, action, now))) };
    }
    case 'waitlist':
      return waitlist(b, ip);
    default:
      throw new HttpError(400, 'Unknown request.');
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'POST only.' }, 405);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: 'Send JSON.' }, 400); }
  try {
    return json(await handle(body, req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? ''));
  } catch (e) {
    if (e instanceof RuleError) return json({ error: e.message, rule: true }, 422);
    if (e instanceof HttpError) return json({ error: e.message }, e.status);
    console.error(e);
    return json({ error: 'Something went wrong backstage.' }, 500);
  }
});
