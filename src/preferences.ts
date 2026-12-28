export const languages = ["ko", "en", "ja"] as const
export type Lang = typeof languages[number]
export type Theme = "light" | "dark"

export function initialLanguage(saved: string | null, locale: string): Lang {
  const base = locale.toLowerCase().split(/[-_]/, 1)[0]
  return languages.find(lang => lang === saved) ?? languages.find(lang => lang === base) ?? "en"
}

export function initialTheme(saved: string | null, dark: boolean): Theme {
  return saved === "light" || saved === "dark" ? saved : dark ? "dark" : "light"
}

// Sandboxed frames can deny the getter. A full store can deny writes independently.
export function preference(key: "noa-lang" | "noa-theme", value?: Lang | Theme): string | null {
  try {
    if (value === undefined) return localStorage.getItem(key)
    localStorage.setItem(key, value)
  } catch {
    // The live page keeps its own selection even without persistence.
  }
  return null
}
