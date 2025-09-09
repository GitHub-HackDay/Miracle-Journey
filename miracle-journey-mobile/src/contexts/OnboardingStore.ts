import { create } from "zustand";

export interface BirthDetails {
  name: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  place: string; // display name
}

export interface OnboardingState {
  birth: BirthDetails;
  preferences: string[];
  notifTimeISO?: string;
  setBirth: (b: Partial<BirthDetails>) => void;
  setPreferences: (prefs: string[]) => void;
  setNotifTime: (iso: string) => void;
  reset: () => void;
}

const initial: OnboardingState = {
  birth: { name: "", date: "", time: "", place: "" },
  preferences: [],
  notifTimeISO: undefined,
  setBirth: () => {},
  setPreferences: () => {},
  setNotifTime: () => {},
  reset: () => {},
};

export const useOnboardingStore = create<OnboardingState>((set) => ({
  ...initial,
  setBirth: (b) => set((s) => ({ birth: { ...s.birth, ...b } })),
  setPreferences: (prefs) => set({ preferences: prefs }),
  setNotifTime: (iso) => set({ notifTimeISO: iso }),
  reset: () => set({ ...initial }),
}));
