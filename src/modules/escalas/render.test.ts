import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Acuidade } from './Acuidade'
import { Decibeis } from './Decibeis'
import { PH } from './PH'

describe('os separadores do módulo desenham sem erros', () => {
  for (const [nome, C] of [['PH', PH], ['Decibeis', Decibeis], ['Acuidade', Acuidade]] as const) {
    it(nome, () => {
      const html = renderToString(createElement(C))
      expect(html).not.toContain('katex-error')
      expect(html).not.toMatch(/NaN|Infinity/)
    })
  }
})
