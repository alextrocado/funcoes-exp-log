import { useCallback, useEffect, useRef, useState } from 'react'
import { N_PASSOS } from './familia'

const PAUSA = 450
const suave = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

export type Construcao = {
  ativo: boolean
  etapa: number
  s: number
  aCorrer: boolean
  tocar: () => void
  seguinte: () => void
  anterior: () => void
  sair: () => void
}

/**
 * Estado da construção animada aˣ → b·a^(x−c) + d (ou logₐ x → …).
 * `aplica[k]` diz se o passo k+1 muda alguma coisa (os que não mudam passam depressa).
 */
export function useConstrucao(aplica: boolean[]): Construcao {
  const [st, setSt] = useState({ ativo: false, etapa: N_PASSOS, s: 1, aCorrer: false })
  const raf = useRef(0)
  const aplicaRef = useRef(aplica)
  aplicaRef.current = aplica
  const para = useCallback(() => cancelAnimationFrame(raf.current), [])
  useEffect(() => para, [para])

  const anima = useCallback(
    (inicio: number, fim: number) => {
      para()
      const reduz = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      if (reduz) {
        setSt({ ativo: true, etapa: fim, s: 1, aCorrer: false })
        return
      }
      const dur = (k: number) => (aplicaRef.current[k - 1] ? 1100 : 300)
      const t0 = performance.now()
      const tick = (t: number) => {
        let el = t - t0
        let k = inicio
        while (k <= fim) {
          const d = dur(k) + (k < fim ? PAUSA : 0)
          if (el < d) break
          el -= d
          k++
        }
        if (k > fim) {
          setSt({ ativo: true, etapa: fim, s: 1, aCorrer: false })
          return
        }
        setSt({ ativo: true, etapa: k, s: suave(Math.min(1, el / dur(k))), aCorrer: true })
        raf.current = requestAnimationFrame(tick)
      }
      setSt({ ativo: true, etapa: inicio, s: 0, aCorrer: true })
      raf.current = requestAnimationFrame(tick)
    },
    [para],
  )

  return {
    ...st,
    tocar: () => anima(1, N_PASSOS),
    seguinte: () => {
      const e = st.ativo ? st.etapa : 0
      if (!st.ativo) {
        para()
        setSt({ ativo: true, etapa: 0, s: 1, aCorrer: false })
      } else if (e < N_PASSOS) anima(e + 1, e + 1)
    },
    anterior: () => {
      para()
      setSt({ ativo: true, etapa: Math.max(0, (st.ativo ? st.etapa : N_PASSOS) - 1), s: 1, aCorrer: false })
    },
    sair: () => {
      para()
      setSt({ ativo: false, etapa: N_PASSOS, s: 1, aCorrer: false })
    },
  }
}
