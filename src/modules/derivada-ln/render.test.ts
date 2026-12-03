import { describe, it, expect } from 'vitest'
import { createElement } from 'react'
import type { ComponentType } from 'react'
import { renderToString } from 'react-dom/server'
import DerivadaLn from './index'
import NumeroE from '../numero-e/index'
import JuroE from '../numero-e/JuroE'
import Euler from '../numero-e/Euler'

describe('renderização sem erros (módulos 7 e 8)', () => {
  const casos: [string, ComponentType][] = [['numero-e', NumeroE], ['juro', JuroE], ['euler', Euler], ['derivada-ln', DerivadaLn]]
  for (const [nome, C] of casos)
    it(nome, () => {
      const html = renderToString(createElement(C))
      expect(html.length).toBeGreaterThan(500)
      expect(html).not.toMatch(/NaN|Infinity|undefined/)
    })
})
