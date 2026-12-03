import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'

type Estado = { projetor: boolean; alterna: () => void; escuro: boolean; alternaTema: () => void }
const Ctx = createContext<Estado>({ projetor: false, alterna: () => {}, escuro: false, alternaTema: () => {} })

export function ProjetorProvider({ children }: { children: ReactNode }) {
  const [projetor, setP] = useState(() => localStorage.getItem('projetor') === '1')
  const [escuro, setE] = useState(() => localStorage.getItem('tema') === 'escuro')
  useEffect(() => {
    document.documentElement.classList.toggle('projetor', projetor)
    localStorage.setItem('projetor', projetor ? '1' : '0')
  }, [projetor])
  useEffect(() => {
    document.documentElement.dataset.tema = escuro ? 'escuro' : 'claro'
    localStorage.setItem('tema', escuro ? 'escuro' : 'claro')
  }, [escuro])
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, [role="slider"]')) return
      if (e.key === 'f' || e.key === 'F') {
        if (document.fullscreenElement) document.exitFullscreen()
        else document.documentElement.requestFullscreen?.()
      }
      if (e.key === 'p' || e.key === 'P') setP(v => !v)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])
  return <Ctx.Provider value={{ projetor, alterna: () => setP(v => !v), escuro, alternaTema: () => setE(v => !v) }}>{children}</Ctx.Provider>
}

export function useProjetor(): [boolean, () => void] {
  const c = useContext(Ctx)
  return [c.projetor, c.alterna]
}
export function useTema(): [boolean, () => void] {
  const c = useContext(Ctx)
  return [c.escuro, c.alternaTema]
}
