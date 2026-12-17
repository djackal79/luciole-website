// Online play talks only to the `fashion-house` edge function. The browser
// cannot read or write the game tables itself.
import { createClient, type RealtimeChannel } from '@supabase/supabase-js';
import type { Action, GameState } from '../engine/types';
import type { RoleId } from '../engine/data';
import { t } from '../i18n';

const SUPABASE_URL = 'https://arlwezgblzgktpqrorpj.supabase.co';
// Public "anon" key: safe in the browser. It grants nothing on the game tables.
const ANON =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFybHdlemdibHpna3RwcXJvcnBqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYxMjU4ODMsImV4cCI6MjEwMTcwMTg4M30.A3QY8RKI8TpRmBPo_hKXX4B8wXgE0OevG7M_bh5O5-s';

const sb = createClient(SUPABASE_URL, ANON, { auth: { persistSession: false } });

export interface RoomReply { room: string; seat?: string; token?: string; state: GameState; version: number }
export class ApiError extends Error { constructor(msg: string, public status: number) { super(msg); } }

async function call(body: Record<string, unknown>): Promise<RoomReply> {
  let res: Response;
  try {
    res = await fetch(`${SUPABASE_URL}/functions/v1/fashion-house`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: `Bearer ${ANON}` },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError(t('Cannot reach the house. Check your connection and try again.'), 0);
  }
  const data = await res.json().catch(() => ({ error: 'Unexpected reply from the server.' }));
  if (!res.ok) throw new ApiError(data.error ?? 'Something went wrong.', res.status);
  return data as RoomReply;
}

export const api = {
  create: (name: string, role: RoleId) => call({ op: 'create', name, role }),
  join: (room: string, name: string, role: RoleId) => call({ op: 'join', room, name, role }),
  resume: (room: string, token: string) => call({ op: 'resume', room, token }),
  state: (room: string) => call({ op: 'state', room }),
  setRole: (room: string, token: string, role: RoleId) => call({ op: 'setRole', room, token, role }),
  start: (room: string, token: string) => call({ op: 'start', room, token }),
  act: (room: string, token: string, action: Action) => call({ op: 'act', room, token, action }),
};

/** Calls `onVersion` whenever the server says the room changed. */
export function watchRoom(room: string, onVersion: (v: number) => void): () => void {
  const ch: RealtimeChannel = sb.channel(`fh:${room}`).on('broadcast', { event: 'v' }, (m) => {
    const v = Number((m.payload as { version?: number })?.version);
    if (Number.isFinite(v)) onVersion(v);
  });
  ch.subscribe();
  return () => { void sb.removeChannel(ch); };
}
