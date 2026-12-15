
import { create } from "zustand";
import type { Language } from "../../types";

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

interface PreferencesState {
  language: Language;
  soundEnabled: boolean;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
  setSoundEnabled: (enabled: boolean) => void;
}

export const usePreferencesStore = create<PreferencesState>((set, get) => ({
  language: readJson<Language>("emberLang", "zh") === "en" ? "en" : "zh",
  soundEnabled: readJson<boolean>("emberAudio", false),
  setLanguage: (language) => {
    localStorage.setItem("emberLang", JSON.stringify(language));
    set({ language });
  },
  toggleLanguage: () => {
    const language = get().language === "zh" ? "en" : "zh";
    localStorage.setItem("emberLang", JSON.stringify(language));
    set({ language });
  },
  setSoundEnabled: (enabled) => {
    localStorage.setItem("emberAudio", JSON.stringify(enabled));
    set({ soundEnabled: enabled });
  }
}));
