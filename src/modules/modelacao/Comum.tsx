import { useEffect, useId, useState } from 'react'
import type { ReactNode } from 'react'
import { usePlot } from '../../plot/Plot'
import { Ponto, RetaH, Rotulo, Segmento } from '../../plot/primitives'
import { Cartao } from '../../ui/Cartao'
import { Tex } from '../../ui/Tex'
import { fmt, fmtTex } from '../../math/format'
import { lerNumero } from './modelos'

/** Número PT; a partir de 10 000 separa as classes com espaço (ex.: 11 460). */
export function num(x: number, casas = 2): string {
  if (Number.isFinite(x) && Math.abs(x) >= 1e4 && Math.abs(x) < 1e9) {
    const [int, dec] = fmt(x, casas).split(',')
    return int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (dec ? ',' + dec : '')
  }
  return fmt(x, casas)
}

export function numTex(x: number, casas = 2): string {
  if (Number.isFinite(x) && Math.abs(x) >= 1e4 && Math.abs(x) < 1e9) {
    const [int, dec] = fmtTex(x, casas).split('{,}')
    return int.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,') + (dec ? '{,}' + dec : '')
  }
  return fmtTex(x, casas)
}

/** Par ordenado em notação PT: (2 ; 3,5) quando há vírgulas decimais. */
export function coordTex(x: string, y: string): string {
  const sep = x.includes('{,}') || y.includes('{,}') ? '\\,;\\,' : ',\\,'
  return `(${x}${sep}${y})`
}

/** Reta y = k arrastável (laranja), com valor arredondado ao passo e limitado a [min, max]. */
export function RetaK({ k, onK, passo, min, max, nome }: { k: number; onK: (k: number) => void; passo: number; min: number; max: number; nome: string }) {
  const casas = Math.max(0, -Math.floor(Math.log10(passo) + 1e-9))
  return (
    <RetaH
      y={k}
      rotulo={`${nome} = ${numTex(k, casas)}`}
      onChange={y => onK(Math.min(max, Math.max(min, Math.round(y / passo) * passo)))}
    />
  )
}

/** Ponto de interseção da curva com y = k, com coordenadas e projeção no eixo horizontal. */
export function Intersecao({ t, k, casasT, casasY, cor = 'var(--rosa)', rotuloT }: { t: number | null; k: number; casasT: number; casasY: number; cor?: string; rotuloT?: string }) {
  const { view } = usePlot()
  if (t === null || !Number.isFinite(t)) return null
  const direita = t > view.xMin + 0.62 * (view.xMax - view.xMin)
  return (
    <>
      <Segmento x1={t} y1={0} x2={t} y2={k} cor={cor} tracejado espessura={2} />
      <Ponto x={t} y={0} cor={cor} r={4} />
      <Ponto x={t} y={k} cor={cor} r={6.5} />
      <Rotulo x={t} y={k} tex={coordTex(numTex(t, casasT), numTex(k, casasY))} cor={cor} ancora={direita ? 'fim' : 'inicio'} dx={direita ? -12 : 12} dy={18} />
      {rotuloT && <Rotulo x={t} y={0} tex={rotuloT} cor={cor} ancora="meio" dx={0} dy={-14} />}
    </>
  )
}

/** Caixa de texto para números (aceita vírgula). */
export function Campo({ rotulo, valor, onChange, unidade, onEnter }: { rotulo: ReactNode; valor: string; onChange: (v: string) => void; unidade?: string; onEnter?: () => void }) {
  const id = useId()
  return (
    <div className="md-campo">
      <label htmlFor={id}>{rotulo}</label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={valor}
        onChange={e => onChange(e.target.value)}
        onBlur={onEnter}
        onKeyDown={e => {
          if (e.key === 'Enter') onEnter?.()
        }}
      />
      {unidade && <span>{unidade}</span>}
    </div>
  )
}

/**
 * Cartão "Resolução gráfica": equação f(t) = k, valor de k editável à mão e solução lida no gráfico.
 */
export function CartaoEquacao({
  equacao,
  k,
  onK,
  casasK,
  min,
  max,
  unidadeK,
  solucao,
  semSolucao,
  foraJanela,
}: {
  equacao: string
  k: number
  onK: (k: number) => void
  casasK: number
  min: number
  max: number
  unidadeK: string
  solucao: ReactNode | null
  semSolucao: ReactNode
  foraJanela?: boolean
}) {
  const [txt, setTxt] = useState(fmt(k, casasK))
  useEffect(() => setTxt(fmt(k, casasK)), [k, casasK])
  const aplica = () => {
    const v = lerNumero(txt)
    if (Number.isFinite(v)) onK(Math.min(max, Math.max(min, v)))
    else setTxt(fmt(k, casasK))
  }
  return (
    <Cartao titulo="Resolução gráfica">
      <p style={{ marginTop: 0 }}>
        Arrasta a reta laranja <Tex>{'y = k'}</Tex> no gráfico (ou escreve o valor). O ponto de interseção com a curva dá a solução da equação.
      </p>
      <Campo rotulo={<Tex>{'k ='}</Tex>} valor={txt} onChange={setTxt} onEnter={aplica} unidade={unidadeK} />
      <div className="destaque" style={{ marginTop: 10 }}>
        <Tex bloco>{equacao}</Tex>
        <div className="md-solucao">{solucao ?? semSolucao}</div>
        {solucao && foraJanela && <div className="md-nota">A interseção está fora da janela: afasta o gráfico (botão −) para a ver.</div>}
      </div>
    </Cartao>
  )
}
