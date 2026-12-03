import { useMemo, useRef } from 'react'
import type { ReactNode } from 'react'
import { usePlot } from './Plot'
import { amostrar } from './sample'
import { texHtml } from '../ui/Tex'

type Fn = (x: number) => number

const COR = 'var(--azul)'

function caminho(pts: [number, number][]): string {
  let d = ''
  for (let i = 0; i < pts.length; i++) d += (i ? 'L' : 'M') + pts[i][0].toFixed(2) + ',' + pts[i][1].toFixed(2)
  return d
}

/** Gráfico de uma função. */
export function Curva({ f, cor = COR, espessura = 3, tracejado, dominio, opacidade = 1 }: { f: Fn; cor?: string; espessura?: number; tracejado?: boolean; dominio?: [number, number]; opacidade?: number }) {
  const { view, largura, altura, toPx } = usePlot()
  const lo = Math.max(view.xMin, dominio ? dominio[0] : -Infinity)
  const hi = Math.min(view.xMax, dominio ? dominio[1] : Infinity)
  const d = useMemo(() => {
    if (!(hi > lo)) return ''
    const span = view.yMax - view.yMin
    const segs = amostrar(f, lo, hi, (largura * (hi - lo)) / (view.xMax - view.xMin), span)
    const yC = (y: number) => Math.min(view.yMax + 3 * span, Math.max(view.yMin - 3 * span, y))
    return segs.map(s => caminho(s.map(([x, y]) => toPx(x, yC(y))))).join('')
  }, [f, lo, hi, view, largura, altura, toPx])
  return <path d={d} fill="none" stroke={cor} strokeWidth={espessura} strokeDasharray={tracejado ? '8 6' : undefined} strokeLinejoin="round" strokeLinecap="round" opacity={opacidade} className="traco" />
}

/** Rótulo em KaTeX colocado num ponto do referencial (dx, dy em px). */
export function Rotulo({ x, y, tex, cor = 'var(--fg)', dx = 8, dy = -8, ancora = 'inicio', fundo = true }: { x: number; y: number; tex: string; cor?: string; dx?: number; dy?: number; ancora?: 'inicio' | 'meio' | 'fim'; fundo?: boolean }) {
  const { toPx } = usePlot()
  const [px, py] = toPx(x, y)
  const html = useMemo(() => texHtml(tex), [tex])
  const W = 260
  const H = 44
  const left = ancora === 'inicio' ? px + dx : ancora === 'meio' ? px + dx - W / 2 : px + dx - W
  const just = ancora === 'inicio' ? 'flex-start' : ancora === 'meio' ? 'center' : 'flex-end'
  return (
    <foreignObject x={left} y={py + dy - H / 2} width={W} height={H} style={{ overflow: 'visible', pointerEvents: 'none' }}>
      <div className="plot-rotulo" style={{ color: cor, justifyContent: just }}>
        <span className={fundo ? 'com-fundo' : undefined} dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </foreignObject>
  )
}

export function Ponto({ x, y, cor = COR, r = 6, oco, rotulo, rdx, rdy }: { x: number; y: number; cor?: string; r?: number; oco?: boolean; rotulo?: string; rdx?: number; rdy?: number }) {
  const { toPx } = usePlot()
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  const [px, py] = toPx(x, y)
  return (
    <>
      <circle cx={px} cy={py} r={r} fill={oco ? 'var(--plot-bg)' : cor} stroke={cor} strokeWidth={2.5} className="traco" />
      {rotulo && <Rotulo x={x} y={y} tex={rotulo} cor={cor} dx={rdx} dy={rdy} />}
    </>
  )
}

/** Ponto que se arrasta (rato, dedo ou teclado). */
export function PontoArrastavel({ x, y, onChange, restringir, cor = 'var(--laranja)', rotulo, rdx, rdy, ariaLabel = 'Ponto arrastável' }: { x: number; y: number; onChange: (x: number, y: number) => void; restringir?: (x: number, y: number) => [number, number]; cor?: string; rotulo?: string; rdx?: number; rdy?: number; ariaLabel?: string }) {
  const { toPx, fromPx, view } = usePlot()
  const ativo = useRef(false)
  const [px, py] = toPx(x, y)
  const aplica = (nx: number, ny: number) => {
    const [rx, ry] = restringir ? restringir(nx, ny) : [nx, ny]
    if (Number.isFinite(rx) && Number.isFinite(ry)) onChange(rx, ry)
  }
  const pos = (e: React.PointerEvent) => {
    const svg = (e.currentTarget as SVGElement).ownerSVGElement!
    const r = svg.getBoundingClientRect()
    const vb = svg.viewBox.baseVal
    return fromPx(((e.clientX - r.left) / r.width) * vb.width, ((e.clientY - r.top) / r.height) * vb.height)
  }
  const passo = (view.xMax - view.xMin) / 100
  if (!Number.isFinite(px) || !Number.isFinite(py)) return null
  return (
    <g
      className="arrastavel"
      tabIndex={0}
      role="slider"
      aria-label={ariaLabel}
      aria-valuenow={x}
      onPointerDown={e => {
        e.stopPropagation()
        ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
        ativo.current = true
      }}
      onPointerMove={e => {
        if (!ativo.current) return
        e.stopPropagation()
        const [nx, ny] = pos(e)
        aplica(nx, ny)
      }}
      onPointerUp={e => {
        ativo.current = false
        e.stopPropagation()
      }}
      onKeyDown={e => {
        const m: Record<string, [number, number]> = { ArrowLeft: [-passo, 0], ArrowRight: [passo, 0], ArrowUp: [0, passo], ArrowDown: [0, -passo] }
        const d = m[e.key]
        if (d) {
          e.preventDefault()
          e.stopPropagation()
          aplica(x + d[0], y + d[1])
        }
      }}
    >
      <circle cx={px} cy={py} r={24} fill="transparent" />
      <circle cx={px} cy={py} r={13} fill={cor} opacity={0.18} />
      <circle cx={px} cy={py} r={7.5} fill={cor} stroke="white" strokeWidth={2.5} />
      {rotulo && <Rotulo x={x} y={y} tex={rotulo} cor={cor} dx={rdx ?? 12} dy={rdy ?? -14} />}
    </g>
  )
}

export function Segmento({ x1, y1, x2, y2, cor = 'var(--muted)', espessura = 2, tracejado, seta }: { x1: number; y1: number; x2: number; y2: number; cor?: string; espessura?: number; tracejado?: boolean; seta?: boolean }) {
  const { toPx } = usePlot()
  const [a, b] = toPx(x1, y1)
  const [c, d] = toPx(x2, y2)
  if (![a, b, c, d].every(Number.isFinite)) return null
  const ang = Math.atan2(d - b, c - a)
  const L = 11
  return (
    <>
      <line x1={a} y1={b} x2={c} y2={d} stroke={cor} strokeWidth={espessura} strokeDasharray={tracejado ? '6 5' : undefined} strokeLinecap="round" className="traco" />
      {seta && <path d={`M${c},${d} L${c - L * Math.cos(ang - 0.45)},${d - L * Math.sin(ang - 0.45)} L${c - L * Math.cos(ang + 0.45)},${d - L * Math.sin(ang + 0.45)} z`} fill={cor} />}
    </>
  )
}

/** Reta que passa em (x0, y0) com declive m (desenhada em toda a janela). */
export function Reta({ x0, y0, declive, cor = 'var(--verde)', espessura = 2.5, tracejado }: { x0: number; y0: number; declive: number; cor?: string; espessura?: number; tracejado?: boolean }) {
  const { view } = usePlot()
  const span = view.xMax - view.xMin
  const a = view.xMin - span
  const b = view.xMax + span
  return <Segmento x1={a} y1={y0 + declive * (a - x0)} x2={b} y2={y0 + declive * (b - x0)} cor={cor} espessura={espessura} tracejado={tracejado} />
}

export function RetaV({ x, cor = 'var(--muted)', espessura = 2, tracejado = true }: { x: number; cor?: string; espessura?: number; tracejado?: boolean }) {
  const { view } = usePlot()
  return <Segmento x1={x} y1={view.yMin - 1} x2={x} y2={view.yMax + 1} cor={cor} espessura={espessura} tracejado={tracejado} />
}

/** Reta horizontal y = k; se `onChange`, arrasta-se na vertical. */
export function RetaH({ y, cor = 'var(--laranja)', espessura = 2.5, tracejado, onChange, rotulo }: { y: number; cor?: string; espessura?: number; tracejado?: boolean; onChange?: (y: number) => void; rotulo?: string }) {
  const { view, toPx, fromPx } = usePlot()
  const ativo = useRef(false)
  const py = toPx(0, y)[1]
  if (!Number.isFinite(py)) return null
  const passo = (view.yMax - view.yMin) / 100
  return (
    <g>
      <Segmento x1={view.xMin - 1} y1={y} x2={view.xMax + 1} y2={y} cor={cor} espessura={espessura} tracejado={tracejado} />
      {rotulo && <Rotulo x={view.xMax} y={y} tex={rotulo} cor={cor} dx={-10} dy={-16} ancora="fim" />}
      {onChange && (
        <g
          className="arrastavel"
          tabIndex={0}
          role="slider"
          aria-label="Reta horizontal arrastável"
          aria-valuenow={y}
          style={{ cursor: 'ns-resize' }}
          onPointerDown={e => {
            e.stopPropagation()
            ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
            ativo.current = true
          }}
          onPointerMove={e => {
            if (!ativo.current) return
            e.stopPropagation()
            const svg = (e.currentTarget as SVGElement).ownerSVGElement!
            const r = svg.getBoundingClientRect()
            const vb = svg.viewBox.baseVal
            onChange(fromPx(0, ((e.clientY - r.top) / r.height) * vb.height)[1])
          }}
          onPointerUp={() => (ativo.current = false)}
          onKeyDown={e => {
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
              e.preventDefault()
              onChange(y + (e.key === 'ArrowUp' ? passo : -passo))
            }
          }}
        >
          <rect x={0} y={py - 14} width="100%" height={28} fill="transparent" />
          <rect x={10} y={py - 13} width={26} height={26} rx={8} fill={cor} />
          <path d={`M${23},${py - 8} l-5,6 h10 z M${23},${py + 8} l-5,-6 h10 z`} fill="white" />
        </g>
      )}
    </g>
  )
}

/** Assíntota (horizontal y = h ou vertical x = v), tracejada. */
export function Assintota({ h, v, cor = 'var(--vermelho)', rotulo }: { h?: number; v?: number; cor?: string; rotulo?: string }) {
  const { view } = usePlot()
  if (h !== undefined && Number.isFinite(h))
    return (
      <>
        <Segmento x1={view.xMin - 1} y1={h} x2={view.xMax + 1} y2={h} cor={cor} espessura={2} tracejado />
        {rotulo && <Rotulo x={view.xMin} y={h} tex={rotulo} cor={cor} dx={10} dy={-16} />}
      </>
    )
  if (v !== undefined && Number.isFinite(v))
    return (
      <>
        <Segmento x1={v} y1={view.yMin - 1} x2={v} y2={view.yMax + 1} cor={cor} espessura={2} tracejado />
        {rotulo && <Rotulo x={v} y={view.yMax} tex={rotulo} cor={cor} dx={8} dy={22} />}
      </>
    )
  return null
}

/** Área sombreada entre f e o eixo (ou entre f e g) em [a, b]. */
export function Regiao({ f, g = () => 0, a, b, cor = 'var(--azul)', opacidade = 0.15 }: { f: Fn; g?: Fn; a: number; b: number; cor?: string; opacidade?: number }) {
  const { toPx } = usePlot()
  const n = 120
  const cima: string[] = []
  const baixo: string[] = []
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n
    const [p, q] = toPx(x, f(x))
    const [r, s] = toPx(x, g(x))
    if ([p, q, r, s].every(Number.isFinite)) {
      cima.push(`${p},${q}`)
      baixo.unshift(`${r},${s}`)
    }
  }
  return <polygon points={[...cima, ...baixo].join(' ')} fill={cor} opacity={opacidade} />
}

/** Grupo genérico para SVG livre dentro do referencial. */
export function Camada({ children }: { children: (ctx: ReturnType<typeof usePlot>) => ReactNode }) {
  return <>{children(usePlot())}</>
}
