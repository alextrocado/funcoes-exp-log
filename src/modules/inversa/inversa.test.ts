import { describe, expect, it } from 'vitest'
import { conjuntoTex, desde, intervaloTex, pertence, R, refletir, semPonto } from './conjuntos'
import { afim, construir, exponencial, FAMILIAS, GALERIA, minhaInicial, quadratica, racional } from './galeria'
import type { IdFamilia } from './galeria'
import { contradominioRestrito, inversaRestrita, inversaTex, invertivelEm, maiorIntervalo, quadTex, ramo } from './restricao'

describe('conjuntos', () => {
  it('notação portuguesa', () => {
    expect(conjuntoTex(R)).toBe('\\mathbb{R}')
    expect(conjuntoTex(desde(0, false))).toBe('\\mathbb{R}^+')
    expect(conjuntoTex(desde(0, true))).toBe('\\mathbb{R}_0^+')
    expect(conjuntoTex(semPonto(0))).toBe('\\mathbb{R}\\setminus\\{0\\}')
    expect(conjuntoTex(desde(1, true))).toBe('\\left[1,\\,+\\infty\\right[')
    expect(intervaloTex({ lo: 0.5, hi: 2, loF: true, hiF: false })).toBe('\\left[0{,}5;\\,2\\right[')
  })
  it('pertence respeita extremos abertos e fechados', () => {
    expect(pertence(desde(0, true), 0)).toBe(true)
    expect(pertence(desde(0, false), 0)).toBe(false)
    expect(pertence(semPonto(2), 2)).toBe(false)
    expect(pertence(semPonto(2), 2.1)).toBe(true)
  })
  it('reflexão em y = x: t = 1 troca as coordenadas e t = ½ cai na bissetriz', () => {
    expect(refletir(2, 5, 1)).toEqual([5, 2])
    expect(refletir(2, 5, 0)).toEqual([2, 5])
    const [x, y] = refletir(2, 5, 0.5)
    expect(x).toBeCloseTo(y)
  })
})

describe('galeria', () => {
  it('f(f⁻¹(x)) = x e f⁻¹(f(x)) = x nas funções invertíveis', () => {
    for (const { fn } of GALERIA) {
      if (!fn.invertivel) continue
      for (const x of [0.3, 1, 2.5]) {
        expect(fn.inversa!.f(fn.f(x))).toBeCloseTo(x, 9)
        expect(fn.f(fn.inversa!.f(x))).toBeCloseTo(x, 9)
      }
    }
  })
  it('as soluções de f(x) = k satisfazem a equação', () => {
    for (const { fn } of GALERIA) {
      for (const k of [-2, 0.5, 3, 7]) {
        const s = fn.resolve(k)
        if (s === 'todas') continue
        for (const x of s) expect(fn.f(x)).toBeCloseTo(k, 9)
      }
    }
  })
  it('x² não é invertível: y = 4 corta em dois pontos; y = −1 não corta', () => {
    const q = quadratica(1, 0, 0)
    expect(q.resolve(4)).toEqual([-2, 2])
    expect(q.resolve(0)).toEqual([0])
    expect(q.resolve(-1)).toEqual([])
    const [a, b] = q.testemunha!
    expect(a).not.toBe(b)
    expect(q.f(a)).toBe(q.f(b))
  })
  it('afim com m = 0 é constante e não invertível', () => {
    const c = afim(0, 3)
    expect(c.invertivel).toBe(false)
    expect(c.resolve(3)).toBe('todas')
    expect(c.resolve(2)).toEqual([])
  })
  it('expressões da inversa', () => {
    expect(afim(2, 1).inversa!.tex).toBe('\\dfrac{x - 1}{2}')
    expect(afim(-1, 0).inversa!.tex).toBe('-x')
    expect(exponencial(2, 0).inversa!.tex).toBe('\\log_{2} x')
    expect(racional(1, 0, 0).inversa!.tex).toBe('\\dfrac{1}{x}')
    expect(racional(2, 1, -3).inversa!.tex).toBe('\\dfrac{2}{x + 3} + 1')
  })
  it('racional: o polo não pertence ao domínio, nem a assíntota horizontal ao contradomínio', () => {
    const r = racional(2, 1, 1)
    expect(Number.isNaN(r.f(1))).toBe(true)
    expect(r.resolve(1)).toEqual([])
    expect(pertence(r.contradominio, 1)).toBe(false)
  })
  it('exponencial: f(x) = k só tem solução para k > d', () => {
    const e = exponencial(3, -1)
    expect(e.resolve(-1)).toEqual([])
    expect(e.resolve(8)[0]).toBeCloseTo(2)
  })
  it('todas as famílias constroem com os valores iniciais', () => {
    for (const fam of Object.keys(FAMILIAS) as IdFamilia[]) {
      const fn = construir(minhaInicial(fam))
      expect(fn.tex.length).toBeGreaterThan(0)
      expect(fn.tex).not.toMatch(/NaN|Infinity/)
    }
  })
})

describe('restrição do domínio da quadrática', () => {
  const x2 = { A: 1, h: 0, d: 0 }
  it('invertível sse o vértice não está no interior', () => {
    expect(invertivelEm(x2, { a: -2, b: 2 })).toBe(false)
    expect(invertivelEm(x2, { a: 0, b: Infinity })).toBe(true)
    expect(invertivelEm(x2, { a: -Infinity, b: 0 })).toBe(true)
    expect(invertivelEm(x2, { a: 1, b: 3 })).toBe(true)
    expect(ramo(x2, { a: -3, b: -1 })).toBe('esquerdo')
  })
  it('x² em [0, +∞[ tem inversa √x; em ]−∞, 0] tem inversa −√x', () => {
    expect(inversaTex(x2, 'direito')).toBe('\\sqrt{x}')
    expect(inversaTex(x2, 'esquerdo')).toBe('-\\sqrt{x}')
    expect(inversaRestrita(x2, 'esquerdo')(9)).toBeCloseTo(-3)
  })
  it('(x − 1)² + 1 e 4 − x²', () => {
    const q = { A: 1, h: 1, d: 1 }
    expect(quadTex(q)).toBe('(x - 1)^2 + 1')
    expect(inversaTex(q, 'direito')).toBe('1 + \\sqrt{x - 1}')
    expect(inversaRestrita(q, 'direito')(5)).toBeCloseTo(3)
    const p = { A: -1, h: 0, d: 4 }
    expect(quadTex(p)).toBe('4 - x^2')
    expect(inversaTex(p, 'direito')).toBe('\\sqrt{4 - x}')
    expect(inversaRestrita(p, 'direito')(0)).toBeCloseTo(2)
  })
  it('contradomínio da restrição', () => {
    expect(contradominioRestrito(x2, { a: 0, b: Infinity })).toEqual({ lo: 0, hi: Infinity, loF: true, hiF: false })
    expect(contradominioRestrito(x2, { a: -1, b: 3 })).toEqual({ lo: 0, hi: 9, loF: true, hiF: true })
    expect(contradominioRestrito({ A: -1, h: 0, d: 4 }, { a: 1, b: Infinity })).toEqual({ lo: -Infinity, hi: 3, loF: false, hiF: true })
  })
  it('maior intervalo que contém x₀', () => {
    expect(maiorIntervalo({ A: 1, h: 1, d: 1 }, 3)).toEqual({ a: 1, b: Infinity })
    expect(maiorIntervalo({ A: 1, h: 1, d: 1 }, -2)).toEqual({ a: -Infinity, b: 1 })
  })
})
