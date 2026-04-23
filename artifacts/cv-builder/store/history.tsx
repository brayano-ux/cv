import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import type { CvHistoryItem } from "@/lib/types";

const STORAGE_KEY = "cv-builder.history.v1";

type HistoryCtx = {
  items: CvHistoryItem[];
  ready: boolean;
  add: (item: CvHistoryItem) => void;
  remove: (id: string) => void;
  get: (id: string) => CvHistoryItem | undefined;
  update: (id: string, patch: Partial<CvHistoryItem>) => void;
  clear: () => void;
};

const Ctx = createContext<HistoryCtx | null>(null);

export function HistoryProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CvHistoryItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setItems(JSON.parse(raw));
      } catch {}
      setReady(true);
    })();
  }, []);

  const persist = useCallback(async (next: CvHistoryItem[]) => {
    setItems(next);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const add = useCallback(
    (item: CvHistoryItem) => {
      setItems((prev) => {
        const next = [item, ...prev].slice(0, 50);
        void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return next;
      });
    },
    [],
  );

  const remove = useCallback((id: string) => {
    setItems((prev) => {
      const next = prev.filter((i) => i.id !== id);
      void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const update = useCallback((id: string, patch: Partial<CvHistoryItem>) => {
    setItems((prev) => {
      const next = prev.map((i) => (i.id === id ? { ...i, ...patch } : i));
      void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const get = useCallback(
    (id: string) => items.find((i) => i.id === id),
    [items],
  );

  const clear = useCallback(() => {
    void persist([]);
  }, [persist]);

  return (
    <Ctx.Provider value={{ items, ready, add, remove, get, update, clear }}>
      {children}
    </Ctx.Provider>
  );
}

export function useHistory() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useHistory must be used within HistoryProvider");
  return ctx;
}
