import { describe, it, expect } from 'vitest'
import { amostrar } from './sample'

describe('amostrar', () => {
  it('não desenha ln fora do domínio', () => {
    const segs = amostrar(Math.log, -2, 5, 500, 10)
    expect(segs.length).toBe(1)
    for (const s of segs) for (const [x] of s) expect(x).toBeGreaterThan(0)
  })
  it('parte 1/x na assíntota', () => {
    expect(amostrar(x => 1 / x, -2, 2, 500, 10)).toHaveLength(2)
  })
  it('exponencial num só segmento', () => {
    expect(amostrar(x => 2 ** x, -5, 5, 500, 10)).toHaveLength(1)
  })
  it('√x começa no bordo do domínio', () => {
    const [s] = amostrar(Math.sqrt, -1, 4, 400, 10)
    expect(s[0][0]).toBeLessThan(1e-6)
  })
})
