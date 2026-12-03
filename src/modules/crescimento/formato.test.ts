import { describe, expect, it } from 'vitest'
import { fmtInteiro, texInteiro } from './formato'

describe('formato de inteiros', () => {
  it('agrupa por classes a partir de 10 000', () => {
    expect(fmtInteiro(4096)).toBe('4096')
    expect(fmtInteiro(1310720)).toBe('1 310 720')
    expect(fmtInteiro(655360.4)).toBe('655 360')
    expect(fmtInteiro(-12000)).toBe('−12 000')
    expect(texInteiro(1310720)).toBe('1\\,310\\,720')
  })
  it('notação científica a partir de 10⁹ e sem NaN', () => {
    expect(fmtInteiro(1.68e9)).toBe('1,68 × 10⁹')
    expect(fmtInteiro(NaN)).toBe('—')
    expect(fmtInteiro(Infinity)).toBe('+∞')
  })
})
