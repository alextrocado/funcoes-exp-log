import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { Escala } from './escalas'
import { distribuirLinhas, posicao } from './escalas'

export type ItemRegua = { valor: number; rotulo: string; cor?: string; ativo?: boolean; onClick?: () => void }
export type Marcador = { valor: number; rotulo: string; cor: string }
export type Marca = { valor: number; texto: string; sub?: string }

/** Anima um valor de `de` até `para` (respeita "reduzir movimento"). */
export function animar(de: number, para: number, ms: number, aplica: (v: number) => void): () => void {
  const reduz = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (reduz || de === para) {
    aplica(para)
    return () => {}
  }
  let raf = 0
  const t0 = performance.now()
  const passo = (agora: number) => {
    const u = Math.min(1, (agora - t0) / ms)
    const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2
    aplica(de + (para - de) * e)
    if (u < 1) raf = requestAnimationFrame(passo)
  }
  raf = requestAnimationFrame(passo)
  return () => cancelAnimationFrame(raf)
}

/** Interruptor "eixo linear ↔ eixo logarítmico". */
export function Interruptor({ log, onChange }: { log: boolean; onChange: (log: boolean) => void }) {
  return (
    <div className="esc-interruptor" role="radiogroup" aria-label="Tipo de eixo">
      <button role="radio" aria-checked={!log} onClick={() => onChange(false)}>
        Eixo linear
      </button>
      <button role="radio" aria-checked={log} onClick={() => onChange(true)}>
        Eixo logarítmico
      </button>
    </div>
  )
}

const ML = 30
const MR = 30
const LINHA_H = 26
const larguraTexto = (s: string, px = 6.7) => s.length * px + 14

type Props = {
  itens: ItemRegua[]
  marcadores?: Marcador[]
  escala: Escala
  logaritmica: boolean
  marcasLin: Marca[]
  marcasLog: Marca[]
  /** cores do gradiente por baixo do eixo logarítmico (ex.: indicador universal de pH) */
  faixa?: string[]
  titulo: string
  ariaLabel: string
}

/** Eixo horizontal com objetos marcados; transita (animado) entre escala linear e logarítmica. */
export function Regua({ itens, marcadores = [], escala, logaritmica, marcasLin, marcasLog, faixa, titulo, ariaLabel }: Props) {
  const uid = 'r' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const caixa = useRef<HTMLDivElement>(null)
  const [W, setW] = useState(640)
  const [t, setT] = useState(logaritmica ? 1 : 0)
  const tRef = useRef(t)
  tRef.current = t

  useLayoutEffect(() => {
    const el = caixa.current
    if (!el) return
    const ro = new ResizeObserver(e => setW(Math.max(260, e[0].contentRect.width)))
    ro.observe(el)
    setW(Math.max(260, el.getBoundingClientRect().width))
    return () => ro.disconnect()
  }, [])

  useEffect(() => animar(tRef.current, logaritmica ? 1 : 0, 900, setT), [logaritmica])

  const U = W - ML - MR
  const X = (v: number, tt = t) => ML + posicao(v, escala, tt) * U
  const larg = itens.map(i => larguraTexto(i.rotulo))
  const centro = (v: number, w: number, tt: number) => Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, X(v, tt)))
  const linhasEm = (tt: number, max = Infinity) => distribuirLinhas(itens.map((it, k) => centro(it.valor, larg[k], tt)), larg, 6, max)
  const nLinhas = Math.max(0, ...linhasEm(0), ...linhasEm(1)) + 1
  const linhas = linhasEm(t, nLinhas)

  const topo = 8
  const eixoY = topo + nLinhas * LINHA_H + 22
  const temFaixa = !!faixa && t > 0
  const baseTick = eixoY + (faixa ? 12 : 0)
  const H = baseTick + 44 + (marcadores.length ? 26 : 0) + 22

  // rótulos das marcas sem se sobreporem
  const desenhaMarcas = (marcas: Marca[], tt: number, opac: number) => {
    if (opac <= 0.01) return null
    let ultimo = -Infinity
    const dir = escala.decrescente ? -1 : 1
    const ordenadas = [...marcas].sort((a, b) => dir * (a.valor - b.valor))
    return ordenadas.map(m => {
      const x = X(m.valor, tt)
      const w = larguraTexto(m.texto, 6.2)
      const mostra = x - w / 2 >= ultimo + 4
      if (mostra) ultimo = x + w / 2
      return (
        <g key={m.texto + m.valor} opacity={opac}>
          <line x1={x} x2={x} y1={eixoY - 5} y2={baseTick + 6} stroke="var(--eixo)" strokeWidth={1.4} />
          {mostra && (
            <text x={x} y={baseTick + 22} textAnchor="middle" className="esc-marca">
              {m.texto}
            </text>
          )}
          {mostra && m.sub && (
            <text x={x} y={baseTick + 38} textAnchor="middle" className="esc-sub">
              {m.sub}
            </text>
          )}
        </g>
      )
    })
  }

  return (
    <div ref={caixa} className="esc-regua">
      <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel}>
        {faixa && (
          <defs>
            <linearGradient id={uid + 'g'} x1="0" x2="1" y1="0" y2="0">
              {faixa.map((c, i) => (
                <stop key={i} offset={i / (faixa.length - 1)} stopColor={c} />
              ))}
            </linearGradient>
          </defs>
        )}
        {temFaixa && <rect x={ML} y={eixoY} width={U} height={10} rx={3} fill={`url(#${uid}g)`} opacity={t} />}
        <line x1={ML - 10} x2={W - MR + 10} y1={eixoY} y2={eixoY} stroke="var(--eixo)" strokeWidth={2} />
        {desenhaMarcas(marcasLin, t, 1 - t)}
        {desenhaMarcas(marcasLog, t, t)}
        <text x={W - MR + 8} y={eixoY - 10} textAnchor="end" className="esc-titulo-eixo">
          {titulo} · {t > 0.5 ? 'escala logarítmica' : 'escala linear'}
        </text>
        {itens.map((it, k) => {
          const x = X(it.valor)
          const cx = centro(it.valor, larg[k], t)
          const y = topo + linhas[k] * LINHA_H
          const cor = it.cor ?? 'var(--azul)'
          return (
            <g
              key={it.rotulo}
              className={'esc-item' + (it.onClick ? ' clicavel' : '')}
              role={it.onClick ? 'button' : undefined}
              tabIndex={it.onClick ? 0 : undefined}
              aria-label={it.onClick ? `Escolher ${it.rotulo}` : undefined}
              onClick={it.onClick}
              onKeyDown={e => {
                if (it.onClick && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault()
                  it.onClick()
                }
              }}
            >
              <line x1={x} x2={cx} y1={eixoY - 2} y2={y + 20} stroke={cor} strokeWidth={1.3} opacity={0.6} />
              <circle cx={x} cy={eixoY} r={5} fill={cor} stroke="var(--plot-bg)" strokeWidth={1.5} />
              <rect x={cx - larg[k] / 2} y={y} width={larg[k]} height={20} rx={6} fill={it.ativo ? cor : 'var(--card)'} stroke={cor} strokeWidth={1.4} />
              <text x={cx} y={y + 14} textAnchor="middle" className="esc-rotulo" fill={it.ativo ? 'white' : 'var(--fg)'}>
                {it.rotulo}
              </text>
            </g>
          )
        })}
        {marcadores.map(m => {
          const x = X(m.valor)
          const w = larguraTexto(m.rotulo, 6.8)
          const cx = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x))
          const yR = baseTick + 50
          return (
            <g key={m.rotulo}>
              <line x1={x} x2={x} y1={eixoY - 16} y2={yR - 4} stroke={m.cor} strokeWidth={2.5} />
              <path d={`M${x - 7},${eixoY - 20} L${x + 7},${eixoY - 20} L${x},${eixoY - 9} z`} fill={m.cor} />
              <rect x={cx - w / 2} y={yR - 2} width={w} height={22} rx={7} fill={m.cor} />
              <text x={cx} y={yR + 13} textAnchor="middle" className="esc-rotulo" fill="white" fontWeight={700}>
                {m.rotulo}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
