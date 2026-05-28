"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { encodeSnapshot } from "@/lib/encoding";
import { isValidShortId } from "@/lib/short-id";
import type { CollectionState, SerializedCollection } from "@/types/collection";

const STORAGE_KEY = "pn-collection-v1";
const SHARE_ID_KEY = "pn-share-id-v1";
const SYNC_DEBOUNCE_MS = 1500;

type Action =
  | { type: "TOGGLE_HAVE"; id: number }
  | { type: "INC_SWAP"; id: number }
  | { type: "DEC_SWAP"; id: number }
  | { type: "RESET_STICKER"; id: number }
  | { type: "BULK_ADD"; ids: number[] }
  | { type: "IMPORT"; state: CollectionState }
  | { type: "RESET_ALL" };

function reducer(state: CollectionState, action: Action): CollectionState {
  switch (action.type) {
    case "TOGGLE_HAVE": {
      const have = new Set(state.have);
      const swap = new Map(state.swap);
      if (have.has(action.id)) {
        have.delete(action.id);
        swap.delete(action.id);
      } else {
        have.add(action.id);
      }
      return { have, swap, updatedAt: Date.now() };
    }
    case "INC_SWAP": {
      const have = new Set(state.have);
      const swap = new Map(state.swap);
      have.add(action.id);
      swap.set(action.id, (swap.get(action.id) ?? 0) + 1);
      return { have, swap, updatedAt: Date.now() };
    }
    case "DEC_SWAP": {
      const swap = new Map(state.swap);
      const current = swap.get(action.id) ?? 0;
      if (current <= 1) swap.delete(action.id);
      else swap.set(action.id, current - 1);
      return { ...state, swap, updatedAt: Date.now() };
    }
    case "RESET_STICKER": {
      const have = new Set(state.have);
      const swap = new Map(state.swap);
      have.delete(action.id);
      swap.delete(action.id);
      return { have, swap, updatedAt: Date.now() };
    }
    case "BULK_ADD": {
      const have = new Set(state.have);
      const swap = new Map(state.swap);
      for (const id of action.ids) {
        if (have.has(id)) {
          swap.set(id, (swap.get(id) ?? 0) + 1);
        } else {
          have.add(id);
        }
      }
      return { have, swap, updatedAt: Date.now() };
    }
    case "IMPORT":
      return { ...action.state, updatedAt: Date.now() };
    case "RESET_ALL":
      return { have: new Set(), swap: new Map(), updatedAt: Date.now() };
    default:
      return state;
  }
}

const initialState: CollectionState = {
  have: new Set(),
  swap: new Map(),
  updatedAt: 0,
};

function serialize(state: CollectionState): SerializedCollection {
  return {
    v: 1,
    have: Array.from(state.have).sort((a, b) => a - b),
    swap: Array.from(state.swap.entries()),
    updatedAt: state.updatedAt,
  };
}

function deserialize(raw: string): CollectionState | null {
  try {
    const parsed = JSON.parse(raw) as SerializedCollection;
    if (parsed.v !== 1) return null;
    return {
      have: new Set(parsed.have),
      swap: new Map(parsed.swap),
      updatedAt: parsed.updatedAt ?? 0,
    };
  } catch {
    return null;
  }
}

type CollectionContextValue = {
  state: CollectionState;
  ready: boolean;
  shareId: string | null;
  setShareId: (id: string | null) => void;
  toggleHave: (id: number) => void;
  incSwap: (id: number) => void;
  decSwap: (id: number) => void;
  resetSticker: (id: number) => void;
  bulkAdd: (ids: number[]) => void;
  importState: (state: CollectionState) => void;
  resetAll: () => void;
  exportJson: () => string;
  importJson: (raw: string) => boolean;
};

const CollectionContext = createContext<CollectionContextValue | null>(null);

export function CollectionProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [shareId, setShareIdState] = useState<string | null>(null);
  const readyRef = useRef(false);
  const lastSyncedKeyRef = useRef<string | null>(null);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const restored = deserialize(raw);
        if (restored) dispatch({ type: "IMPORT", state: restored });
      }
      const storedId = window.localStorage.getItem(SHARE_ID_KEY);
      if (storedId && isValidShortId(storedId)) setShareIdState(storedId);
    } catch {
      // private mode, quota, etc — fall back to in-memory
    }
    readyRef.current = true;
  }, []);

  useEffect(() => {
    if (!readyRef.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serialize(state)));
    } catch {
      // ignore storage failures
    }
  }, [state]);

  const setShareId = useCallback((id: string | null) => {
    setShareIdState(id);
    try {
      if (id) window.localStorage.setItem(SHARE_ID_KEY, id);
      else window.localStorage.removeItem(SHARE_ID_KEY);
    } catch {
      // ignore storage failures
    }
  }, []);

  useEffect(() => {
    if (!readyRef.current || !shareId) return;
    if (state.updatedAt === 0) return;
    const key = `${shareId}:${state.updatedAt}`;
    if (lastSyncedKeyRef.current === key) return;
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => {
      lastSyncedKeyRef.current = key;
      const encoded = encodeSnapshot({ have: state.have, swap: state.swap });
      void fetch("/api/share", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ d: encoded, id: shareId }),
        keepalive: true,
      }).catch(() => {
        lastSyncedKeyRef.current = null;
      });
    }, SYNC_DEBOUNCE_MS);
    return () => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, [state, shareId]);

  const value = useMemo<CollectionContextValue>(
    () => ({
      state,
      ready: readyRef.current,
      shareId,
      setShareId,
      toggleHave: (id) => dispatch({ type: "TOGGLE_HAVE", id }),
      incSwap: (id) => dispatch({ type: "INC_SWAP", id }),
      decSwap: (id) => dispatch({ type: "DEC_SWAP", id }),
      resetSticker: (id) => dispatch({ type: "RESET_STICKER", id }),
      bulkAdd: (ids) => dispatch({ type: "BULK_ADD", ids }),
      importState: (next) => dispatch({ type: "IMPORT", state: next }),
      resetAll: () => dispatch({ type: "RESET_ALL" }),
      exportJson: () => JSON.stringify(serialize(state), null, 2),
      importJson: (raw) => {
        const restored = deserialize(raw);
        if (!restored) return false;
        dispatch({ type: "IMPORT", state: restored });
        return true;
      },
    }),
    [state, shareId, setShareId],
  );

  return <CollectionContext.Provider value={value}>{children}</CollectionContext.Provider>;
}

export function useCollection(): CollectionContextValue {
  const ctx = useContext(CollectionContext);
  if (!ctx) throw new Error("useCollection must be used within CollectionProvider");
  return ctx;
}
