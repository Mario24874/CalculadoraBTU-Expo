import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { detectLang, translate, type Key, type Lang } from './i18n'

interface LangCtx { lang: Lang; toggle: () => void; t: (key: Key, vars?: Record<string, string | number>) => string }
const Ctx = createContext<LangCtx | null>(null)

function deviceLocale(): string | undefined {
  try { return Intl.DateTimeFormat().resolvedOptions().locale } catch { return undefined }
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => detectLang(deviceLocale()))
  const toggle = useCallback(() => setLang((l) => (l === 'es' ? 'en' : 'es')), [])
  const value = useMemo<LangCtx>(() => ({ lang, toggle, t: (key, vars) => translate(lang, key, vars) }), [lang, toggle])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useLang(): LangCtx {
  const v = useContext(Ctx)
  if (!v) throw new Error('useLang debe usarse dentro de <LangProvider>')
  return v
}
