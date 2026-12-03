import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import Bacterias from './Bacterias'
import LinearExp from './LinearExp'
import Decrescimento from './Decrescimento'

const limpo = (html: string) => {
  expect(html.length).toBeGreaterThan(2000)
  // nem no texto nem nos atributos do SVG (coordenadas, caminhos)
  expect(html).not.toMatch(/NaN|Infinity|undefined/)
}

describe('crescimento: cada separador desenha sem NaN/Infinity', () => {
  it('Bactérias', () => limpo(renderToString(createElement(Bacterias))))
  it('Linear vs exponencial', () => limpo(renderToString(createElement(LinearExp))))
  it('Decrescimento', () => limpo(renderToString(createElement(Decrescimento))))
})
