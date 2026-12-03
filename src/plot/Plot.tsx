import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { fmt } from '../math/format'

export type Janela = { xMin: number; xMax: number; yMin: number; yMax: number }

export type PlotCtx = {
  toPx: (x: number, y: number) => [number, number]
  fromPx: (px: number, py: number) => [number, number]
  view: Janela
  largura: number
  altura: number
  /** px por unidade */
  ex: number
  ey: number
}

const Ctx = createContext<PlotCtx | null>(null)

export function usePlot(): PlotCtx {
  const c = useContext(Ctx)
  if (!c) throw new Error('usePlot fora de <Plot>')
  return c
}

/** Passo "bonito" (1, 2, 5 × 10ᵏ) para ~alvo divisões. */
function passoBonito(span: number, alvo: number): number {
  const bruto = span / Math.max(1, alvo)
  const p = Math.pow(10, Math.floor(Math.log10(bruto)))
  const m = bruto / p
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p
}

type Props = {
  view: Janela
  /** altura em px (no telemóvel encolhe para manter proporção) */
  altura?: number
  /** mesma escala nos dois eixos (ajusta y) */
  mesmaEscala?: boolean
  grelha?: boolean
  rotulosEixos?: { x: string; y: string }
  /** permite arrastar/zoom (por omissão sim) */
  navegavel?: boolean
  onViewChange?: (v: Janela) => void
  children?: ReactNode
  ariaLabel?: string
}

const MIN_SPAN = 1e-3
const MAX_SPAN = 1e5

export function Plot({ view, altura = 440, mesmaEscala, grelha = true, rotulosEixos = { x: 'x', y: 'y' }, navegavel = true, onViewChange, children, ariaLabel }: Props) {
  const uid = 'p' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const caixa = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const [largura, setLargura] = useState(600)
  const chave = `${view.xMin},${view.xMax},${view.yMin},${view.yMax}`
  const [v, setV] = useState<Janela>(view)
  useEffect(() => {
    setV(view)
  }, [chave]) // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    const el = caixa.current
    if (!el) return
    const ro = new ResizeObserver(e => setLargura(Math.max(200, e[0].contentRect.width)))
    ro.observe(el)
    setLargura(Math.max(200, el.getBoundingClientRect().width))
    return () => ro.disconnect()
  }, [])

  const h = Math.round(Math.min(altura, largura * 0.85))
  const w = largura

  // janela efetiva (mesma escala ajusta y à volta do centro)
  const ef = useMemo<Janela>(() => {
    if (!mesmaEscala) return v
    const cy = (v.yMin + v.yMax) / 2
    const spanY = ((v.xMax - v.xMin) * h) / w
    return { xMin: v.xMin, xMax: v.xMax, yMin: cy - spanY / 2, yMax: cy + spanY / 2 }
  }, [v, mesmaEscala, h, w])

  const ex = w / (ef.xMax - ef.xMin)
  const ey = h / (ef.yMax - ef.yMin)
  const toPx = useCallback((x: number, y: number): [number, number] => [(x - ef.xMin) * ex, h - (y - ef.yMin) * ey], [ef, ex, ey, h])
  const fromPx = useCallback((px: number, py: number): [number, number] => [ef.xMin + px / ex, ef.yMin + (h - py) / ey], [ef, ex, ey, h])

  const atualiza = useCallback((nv: Janela) => {
    setV(nv)
    onViewChange?.(nv)
  }, [onViewChange])

  // ---------- pan e pinça ----------
  const ptrs = useRef(new Map<number, { x: number; y: number }>())
  const inicio = useRef<{ v: Janela; pts: { x: number; y: number }[] } | null>(null)

  const local = (e: { clientX: number; clientY: number }) => {
    const r = svgRef.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * w, y: ((e.clientY - r.top) / r.height) * h }
  }

  const onDown = (e: React.PointerEvent) => {
    if (!navegavel) return
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
    ptrs.current.set(e.pointerId, local(e))
    inicio.current = { v: ef, pts: [...ptrs.current.values()] }
  }
  const onMove = (e: React.PointerEvent) => {
    if (!navegavel || !ptrs.current.has(e.pointerId) || !inicio.current) return
    ptrs.current.set(e.pointerId, local(e))
    const pts = [...ptrs.current.values()]
    const ini = inicio.current
    const sx = (ini.v.xMax - ini.v.xMin) / w
    const sy = (ini.v.yMax - ini.v.yMin) / h
    if (pts.length === 1 && ini.pts.length === 1) {
      const dx = (pts[0].x - ini.pts[0].x) * sx
      const dy = (pts[0].y - ini.pts[0].y) * sy
      atualiza({ xMin: ini.v.xMin - dx, xMax: ini.v.xMax - dx, yMin: ini.v.yMin + dy, yMax: ini.v.yMax + dy })
    } else if (pts.length >= 2 && ini.pts.length >= 2) {
      const d0 = Math.hypot(ini.pts[0].x - ini.pts[1].x, ini.pts[0].y - ini.pts[1].y)
      const d1 = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
      if (d0 > 10) zoomEm(ini.v, (ini.pts[0].x + ini.pts[1].x) / 2, (ini.pts[0].y + ini.pts[1].y) / 2, d0 / d1)
    }
  }
  const onUp = (e: React.PointerEvent) => {
    ptrs.current.delete(e.pointerId)
    inicio.current = ptrs.current.size ? { v: ef, pts: [...ptrs.current.values()] } : null
  }

  const zoomEm = useCallback((base: Janela, cxPx: number, cyPx: number, f: number) => {
    const spanX = (base.xMax - base.xMin) * f
    if (spanX < MIN_SPAN || spanX > MAX_SPAN) return
    const cx = base.xMin + (cxPx / w) * (base.xMax - base.xMin)
    const cy = base.yMax - (cyPx / h) * (base.yMax - base.yMin)
    atualiza({
      xMin: cx - (cx - base.xMin) * f,
      xMax: cx + (base.xMax - cx) * f,
      yMin: cy - (cy - base.yMin) * f,
      yMax: cy + (base.yMax - cy) * f,
    })
  }, [w, h, atualiza])

  useEffect(() => {
    const el = svgRef.current
    if (!el || !navegavel) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const r = el.getBoundingClientRect()
      zoomEm(ef, ((e.clientX - r.left) / r.width) * w, ((e.clientY - r.top) / r.height) * h, Math.exp(e.deltaY * 0.0015))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [ef, zoomEm, w, h, navegavel])

  // ---------- grelha e eixos ----------
  const px = passoBonito(ef.xMax - ef.xMin, w / 70)
  const py = mesmaEscala ? px : passoBonito(ef.yMax - ef.yMin, h / 55)
  const ticksX: number[] = []
  for (let t = Math.ceil(ef.xMin / px) * px; t <= ef.xMax; t += px) ticksX.push(Math.abs(t) < px * 1e-9 ? 0 : t)
  const ticksY: number[] = []
  for (let t = Math.ceil(ef.yMin / py) * py; t <= ef.yMax; t += py) ticksY.push(Math.abs(t) < py * 1e-9 ? 0 : t)
  const casas = (p: number) => Math.max(0, -Math.floor(Math.log10(p) + 1e-9))
  const [ox, oy] = toPx(0, 0)
  const eixoY = Math.min(Math.max(ox, 0), w) // eixo preso ao bordo se fora
  const eixoX = Math.min(Math.max(oy, 0), h)
  const rotY = eixoY < 30 ? 6 : -6
  const rotX = eixoX > h - 24 ? -8 : 18

  const ctx: PlotCtx = { toPx, fromPx, view: ef, largura: w, altura: h, ex, ey }

  return (
    <div ref={caixa} className="plot">
      <svg
        ref={svgRef}
        width="100%"
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        role="img"
        aria-label={ariaLabel ?? 'Gráfico'}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        style={{ touchAction: 'none', cursor: navegavel ? 'grab' : 'default' }}
      >
        <defs>
          <marker id={uid + "seta"} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="var(--eixo)" />
          </marker>
          <clipPath id={uid + "clip"}>
            <rect x="0" y="0" width={w} height={h} />
          </clipPath>
        </defs>
        <rect x="0" y="0" width={w} height={h} fill="var(--plot-bg)" />
        {grelha && (
          <g stroke="var(--grelha)" strokeWidth={1}>
            {ticksX.map(t => {
              const x = toPx(t, 0)[0]
              return <line key={'gx' + t} x1={x} x2={x} y1={0} y2={h} />
            })}
            {ticksY.map(t => {
              const y = toPx(0, t)[1]
              return <line key={'gy' + t} x1={0} x2={w} y1={y} y2={y} />
            })}
          </g>
        )}
        <g stroke="var(--eixo)" strokeWidth={1.6}>
          <line x1={0} x2={w - 2} y1={eixoX} y2={eixoX} markerEnd={`url(#${uid}seta)`} />
          <line x1={eixoY} x2={eixoY} y1={h} y2={2} markerEnd={`url(#${uid}seta)`} />
        </g>
        <g className="plot-num" fill="var(--muted)">
          {ticksX.filter(t => t !== 0).map(t => {
            const x = toPx(t, 0)[0]
            if (x < 12 || x > w - 20) return null
            return (
              <text key={'tx' + t} x={x} y={eixoX + rotX} textAnchor="middle">
                {fmt(t, casas(px))}
              </text>
            )
          })}
          {ticksY.filter(t => t !== 0).map(t => {
            const y = toPx(0, t)[1]
            if (y < 12 || y > h - 10) return null
            return (
              <text key={'ty' + t} x={eixoY + rotY} y={y + 4} textAnchor={rotY < 0 ? 'end' : 'start'}>
                {fmt(t, casas(py))}
              </text>
            )
          })}
          {ox > 0 && ox < w && oy > 0 && oy < h && (
            <text x={ox - 6} y={oy + 16} textAnchor="end">O</text>
          )}
        </g>
        <g className="plot-eixo-rotulo" fill="var(--eixo)">
          <text x={w - 8} y={eixoX - 8} textAnchor="end">{rotulosEixos.x}</text>
          <text x={eixoY + 10} y={16}>{rotulosEixos.y}</text>
        </g>
        <Ctx.Provider value={ctx}>
          <g clipPath={`url(#${uid}clip)`}>{children}</g>
        </Ctx.Provider>
      </svg>
      {navegavel && (
        <div className="plot-zoom" onPointerDown={e => e.stopPropagation()}>
          <button aria-label="Aproximar" onClick={() => zoomEm(ef, w / 2, h / 2, 0.7)}>+</button>
          <button aria-label="Afastar" onClick={() => zoomEm(ef, w / 2, h / 2, 1 / 0.7)}>−</button>
          <button aria-label="Repor vista" onClick={() => atualiza(view)}>⟲</button>
        </div>
      )}
    </div>
  )
}
