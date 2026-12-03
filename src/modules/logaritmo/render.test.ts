import { describe, it, expect } from 'vitest'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import Laboratorio from '../laboratorio'
import Logaritmo from '.'
import OQueE from './OQueE'
import Familia from './Familia'
import Regras from './Regras'
import Equacoes from './Equacoes'
import { DesafioAlvo } from '../laboratorio/partilhado/DesafioAlvo'

// teste de fumo: os componentes renderizam (sem browser) e não mostram NaN/undefined
describe('renderização', () => {
  for (const [nome, C] of [
    ['laboratorio', Laboratorio],
    ['logaritmo', Logaritmo],
    ['o que é', OQueE],
    ['família', Familia],
    ['regras', Regras],
    ['equações', Equacoes],
  ] as const) {
    it(nome, () => {
      const html = renderToString(createElement(C))
      expect(html.length).toBeGreaterThan(500)
      expect(html).not.toMatch(/NaN|undefined|>Infinity</)
    })
  }
  for (const tipo of ['exp', 'log'] as const)
    it(`desafio acerta no gráfico (${tipo})`, () => {
      const html = renderToString(createElement(DesafioAlvo, { tipo, view: { xMin: -6, xMax: 6, yMin: -6, yMax: 6 } }))
      expect(html).toContain('Acerta no gráfico')
      expect(html).not.toMatch(/NaN|undefined/)
    })
})
