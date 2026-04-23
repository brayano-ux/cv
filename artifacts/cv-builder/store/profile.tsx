import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { emptyCv, type Cv } from "@/lib/types";

const STORAGE_KEY = "cv-builder.profile.v1";

type ProfileCtx = {
  profile: Cv;
  ready: boolean;
  setProfile: (next: Cv) => void;
  patchProfile: (patch: Partial<Cv>) => void;
  resetProfile: () => void;
};

const Ctx = createContext<ProfileCtx | null>(null);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfileState] = useState<Cv>(emptyCv);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Cv;
          setProfileState({ ...emptyCv, ...parsed });
        }
      } catch {}
      setReady(true);
    })();
  }, []);

  const persist = useCallback(async (next: Cv) => {
    setProfileState(next);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const setProfile = useCallback(
    (next: Cv) => {
      void persist(next);
    },
    [persist],
  );

  const patchProfile = useCallback(
    (patch: Partial<Cv>) => {
      setProfileState((prev) => {
        const next = { ...prev, ...patch };
        void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return next;
      });
    },
    [],
  );

  const resetProfile = useCallback(() => {
    void persist(emptyCv);
  }, [persist]);

  return (
    <Ctx.Provider value={{ profile, ready, setProfile, patchProfile, resetProfile }}>
      {children}
    </Ctx.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useProfile must be used within ProfileProvider");
  return ctx;
}
