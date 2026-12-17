import { create } from 'zustand';
import { addPlayer, applyAction, createLobby, startGame, RuleError } from '../engine/engine';
import { botAction, BOT_NAMES } from '../engine/bot';
import { ROLES, type RoleId } from '../engine/data';
import type { Action, GameState } from '../engine/types';
import { api, ApiError, watchRoom, type RoomReply } from '../net/api';
import { t } from '../i18n';

export type Screen = 'home' | 'solo' | 'online' | 'table' | 'howto' | 'lookbook';

interface Store {
  screen: Screen;
  mode: 'solo' | 'online' | null;
  game: GameState | null;
  me: string | null; // my seat id
  room: string | null;
  token: string | null;
  version: number;
  busy: boolean;
  error: string | null;
  go: (s: Screen) => void;
  clearError: () => void;
  startSolo: (name: string, role: RoleId, rivals: number) => void;
  resumeSolo: () => boolean;
  act: (a: Action) => Promise<void>;
  botStep: () => void;
  createRoom: (name: string, role: RoleId) => Promise<void>;
  joinRoom: (room: string, name: string, role: RoleId) => Promise<void>;
  resumeRoom: (room: string) => Promise<boolean>;
  setRole: (role: RoleId) => Promise<void>;
  startRoom: () => Promise<void>;
  refresh: () => Promise<void>;
  leave: () => void;
}

const SOLO_KEY = 'fh.solo';
const seatKey = (room: string) => `fh.seat.${room}`;
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };
const load = <T,>(k: string): T | null => { try { const r = localStorage.getItem(k); return r ? (JSON.parse(r) as T) : null; } catch { return null; } };
const drop = (k: string) => { try { localStorage.removeItem(k); } catch { /* ignore */ } };

let unwatch: (() => void) | null = null;
const msg = (e: unknown) => (e instanceof RuleError || e instanceof ApiError ? e.message : t('Something went wrong. Try again.'));

export const useGame = create<Store>((set, get) => {
  const applyReply = (r: RoomReply) => {
    if (r.version < get().version && get().room === r.room) return;
    set({ game: r.state, version: r.version, room: r.room, ...(r.seat ? { me: r.seat } : {}) });
  };
  const watch = (room: string) => {
    unwatch?.();
    unwatch = watchRoom(room, (v) => { if (v > get().version) void get().refresh(); });
  };
  const online = async (fn: () => Promise<RoomReply>) => {
    set({ busy: true, error: null });
    try { applyReply(await fn()); } catch (e) { set({ error: msg(e) }); void get().refresh(); } finally { set({ busy: false }); }
  };

  return {
    screen: 'home', mode: null, game: null, me: null, room: null, token: null, version: 0, busy: false, error: null,

    go: (screen) => set({ screen, error: null }),
    clearError: () => set({ error: null }),

    startSolo: (name, role, rivals) => {
      let s = createLobby((Math.random() * 2 ** 31) | 0);
      s = addPlayer(s, { name: name || 'My House', role });
      const others = ROLES.map((r) => r.id).filter((r) => r !== role).sort(() => Math.random() - 0.5);
      for (let i = 0; i < rivals; i++) s = addPlayer(s, { name: BOT_NAMES[i], role: others[i % others.length], isBot: true });
      s = startGame(s, Date.now());
      save(SOLO_KEY, s);
      set({ mode: 'solo', game: s, me: 'p0', room: null, token: null, version: 0, screen: 'table', error: null });
    },

    resumeSolo: () => {
      const s = load<GameState>(SOLO_KEY);
      if (!s || s.v !== 3 || s.status !== 'playing') return false;
      set({ mode: 'solo', game: s, me: 'p0', room: null, token: null, screen: 'table' });
      return true;
    },

    act: async (a) => {
      const { mode, game, me, room, token } = get();
      if (!game || !me) return;
      if (mode === 'solo') {
        try {
          const next = applyAction(game, me, a, Date.now());
          save(SOLO_KEY, next);
          set({ game: next, error: null });
        } catch (e) { set({ error: msg(e) }); }
        return;
      }
      if (room && token) await online(() => api.act(room, token, a));
    },

    botStep: () => {
      const { game, mode } = get();
      if (mode !== 'solo' || !game || game.status !== 'playing') return;
      const p = game.players[game.current];
      if (!p.isBot) return;
      const next = applyAction(game, p.id, botAction(game), Date.now());
      save(SOLO_KEY, next);
      set({ game: next });
    },

    createRoom: async (name, role) => {
      set({ busy: true, error: null });
      try {
        const r = await api.create(name, role);
        save(seatKey(r.room), { token: r.token });
        set({ mode: 'online', token: r.token!, version: 0 });
        applyReply(r);
        watch(r.room);
        history.replaceState(null, '', `?room=${r.room}`);
      } catch (e) { set({ error: msg(e) }); } finally { set({ busy: false }); }
    },

    joinRoom: async (room, name, role) => {
      set({ busy: true, error: null });
      try {
        const r = await api.join(room.toUpperCase(), name, role);
        save(seatKey(r.room), { token: r.token });
        set({ mode: 'online', token: r.token!, version: 0 });
        applyReply(r);
        watch(r.room);
        history.replaceState(null, '', `?room=${r.room}`);
        if (r.state.status === 'playing') set({ screen: 'table' });
      } catch (e) { set({ error: msg(e) }); } finally { set({ busy: false }); }
    },

    resumeRoom: async (room) => {
      const saved = load<{ token: string }>(seatKey(room.toUpperCase()));
      if (!saved) return false;
      try {
        const r = await api.resume(room.toUpperCase(), saved.token);
        set({ mode: 'online', token: saved.token, version: 0 });
        applyReply(r);
        watch(r.room);
        set({ screen: r.state.status === 'lobby' ? 'online' : 'table' });
        return true;
      } catch (e) {
        if (e instanceof ApiError && (e.status === 403 || e.status === 404)) drop(seatKey(room.toUpperCase()));
        return false;
      }
    },

    setRole: async (role) => { const { room, token } = get(); if (room && token) await online(() => api.setRole(room, token, role)); },
    startRoom: async () => {
      const { room, token } = get();
      if (!room || !token) return;
      await online(() => api.start(room, token));
      if (get().game?.status === 'playing') set({ screen: 'table' });
    },

    refresh: async () => {
      const { room, mode } = get();
      if (mode !== 'online' || !room) return;
      try {
        const r = await api.state(room);
        applyReply(r);
        if (r.state.status !== 'lobby' && get().screen === 'online') set({ screen: 'table' });
      } catch { /* the next poll will retry */ }
    },

    leave: () => {
      unwatch?.(); unwatch = null;
      if (get().mode === 'solo' && get().game?.status === 'ended') drop(SOLO_KEY);
      history.replaceState(null, '', location.pathname);
      set({ mode: null, game: null, me: null, room: null, token: null, version: 0, screen: 'home', error: null });
    },
  };
});

export const hasSoloSave = () => {
  const s = load<GameState>(SOLO_KEY);
  return !!s && s.v === 3 && s.status === 'playing';
};
