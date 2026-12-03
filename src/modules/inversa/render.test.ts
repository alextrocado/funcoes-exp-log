import katex from 'katex'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { conjuntoTex } from './conjuntos'
import { construir, FAMILIAS, GALERIA } from './galeria'
import type { IdFamilia } from './galeria'
import { Raizes } from './Raizes'
import { Reflexao } from './Reflexao'
import { Restringir } from './Restringir'
import { TesteReta } from './TesteReta'
import { contradominioRestrito, inversaTex, quadTex } from './restricao'
import { intervaloTex } from './conjuntos'

const compila = (tex: string) => katex.renderToString(tex, { throwOnError: true, strict: false })

describe('TeX gerado é sempre válido e sem NaN/Infinity', () => {
  it('galeria', () => {
    for (const { fn } of GALERIA) {
      for (const t of [fn.tex, conjuntoTex(fn.dominio), conjuntoTex(fn.contradominio), fn.inversa?.tex ?? 'x']) {
        expect(() => compila(t)).not.toThrow()
        expect(t).not.toMatch(/NaN|Infinity/)
      }
    }
  })
  it('todas as combinações dos seletores de "a minha função"', () => {
    for (const fam of Object.keys(FAMILIAS) as IdFamilia[]) {
      const specs = FAMILIAS[fam].params
      const valores = specs.map(s => {
        const vs: number[] = []
        for (let v = s.min; v <= s.max + 1e-9; v += s.passo) {
          const r = Math.round(v / s.passo) * s.passo
          if (!s.evitar?.some(e => Math.abs(e - r) < 1e-9)) vs.push(r)
        }
        return vs
      })
      const combina = (i: number, p: Record<string, number>) => {
        if (i === specs.length) {
          const fn = construir({ familia: fam, p })
          for (const t of [fn.tex, conjuntoTex(fn.dominio), conjuntoTex(fn.contradominio), fn.inversa?.tex ?? 'x']) {
            expect(t).not.toMatch(/NaN|Infinity/)
            compila(t)
          }
          if (fn.inversa) for (const x of [-1.3, 0.7, 2.2]) {
            const y = fn.f(x)
            if (Number.isFinite(y)) expect(fn.inversa.f(y)).toBeCloseTo(x, 6)
          }
          return
        }
        for (const v of valores[i]) combina(i + 1, { ...p, [specs[i].id]: v })
      }
      combina(0, {})
    }
  })
  it('restrição da quadrática', () => {
    for (const q of [{ A: 1, h: 0, d: 0 }, { A: 1, h: 1, d: 1 }, { A: -1, h: 0, d: 4 }]) {
      compila(quadTex(q))
      compila(inversaTex(q, 'direito'))
      compila(inversaTex(q, 'esquerdo'))
      compila(intervaloTex(contradominioRestrito(q, { a: -Infinity, b: q.h })))
    }
  })
})

describe('os separadores do módulo desenham sem erros', () => {
  for (const [nome, C] of [['TesteReta', TesteReta], ['Restringir', Restringir], ['Reflexao', Reflexao], ['Raizes', Raizes]] as const) {
    it(nome, () => {
      const html = renderToString(createElement(C))
      expect(html).not.toContain('katex-error')
      expect(html).not.toMatch(/NaN|Infinity/)
    })
  }
})
