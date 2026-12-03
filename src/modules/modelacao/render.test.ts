import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import Cafe from './Cafe'
import Radioativo from './Radioativo'
import Juro from './Juro'
import Logistica from './Logistica'

const limpo = (html: string) => {
  expect(html.length).toBeGreaterThan(2000)
  // nem no texto nem nos atributos do SVG (coordenadas, caminhos)
  expect(html).not.toMatch(/NaN|Infinity|undefined/)
}

describe('modelação: cada separador desenha sem NaN/Infinity', () => {
  it('Café', () => limpo(renderToString(createElement(Cafe))))
  it('Radioativo', () => limpo(renderToString(createElement(Radioativo))))
  it('Juro', () => limpo(renderToString(createElement(Juro))))
  it('Logística', () => limpo(renderToString(createElement(Logistica))))
})
