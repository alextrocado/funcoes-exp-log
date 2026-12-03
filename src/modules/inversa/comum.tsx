import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { usePlot } from '../../plot/Plot'
import { amostrar } from '../../plot/sample'
import { Slider } from '../../ui/Slider'
import { Tex } from '../../ui/Tex'
import type { Conjunto } from './conjuntos'
import { refletir } from './conjuntos'
import type { Fn, IdFamilia, IdGaleria, Minha } from './galeria'
import { FAMILIAS, GALERIA, minhaInicial } from './galeria'

/** Botões da galeria de funções + controlos de "a minha função". */
export function EscolhaFuncao({ id, onId, minha, onMinha }: { id: IdGaleria; onId: (id: IdGaleria) => void; minha: Minha; onMinha: (m: Minha) => void }) {
  const fam = FAMILIAS[minha.familia]
  return (
    <div>
      <div className="inv-galeria" role="group" aria-label="Escolhe a função">
        {GALERIA.map(g => (
          <button key={g.id} aria-pressed={id === g.id} onClick={() => onId(g.id)}>
            <Tex>{g.fn.tex}</Tex>
          </button>
        ))}
        <button className="inv-minha" aria-pressed={id === 'minha'} onClick={() => onId('minha')}>
          A minha função
        </button>
      </div>
      {id === 'minha' && (
        <div className="inv-minha-painel">
          <div className="inv-familias" role="group" aria-label="Família">
            {(Object.keys(FAMILIAS) as IdFamilia[]).map(k => (
              <button key={k} aria-pressed={minha.familia === k} onClick={() => onMinha(minhaInicial(k))}>
                {FAMILIAS[k].nome}
              </button>
            ))}
          </div>
          <div className="inv-modelo">
            <Tex>{`f(x) = ${fam.modelo}`}</Tex>
          </div>
          {fam.params.map(s => (
            <Slider
              key={minha.familia + s.id}
              rotulo={s.id}
              valor={minha.p[s.id]}
              min={s.min}
              max={s.max}
              passo={s.passo}
              evitar={s.evitar}
              onChange={v => onMinha({ ...minha, p: { ...minha.p, [s.id]: v } })}
            />
          ))}
        </div>
      )}
    </div>
  )
}

/** Caixa de estado: verde (sim) ou vermelha (não). */
export function Estado({ ok, children }: { ok: boolean; children: ReactNode }) {
  return <div className={'inv-estado ' + (ok ? 'ok' : 'nao')}>{children}</div>
}

/** Extremos para recortar conjuntos infinitos à zona visível (nos dois eixos). */
function limites(view: { xMin: number; xMax: number; yMin: number; yMax: number }): [number, number] {
  return [Math.min(view.xMin, view.yMin) - 1, Math.max(view.xMax, view.yMax) + 1]
}

/**
 * Conjunto desenhado como faixa grossa sobre um eixo (domínio no eixo Ox, contradomínio no eixo Oy).
 * Com t > 0 a faixa é transformada pela reflexão em y = x (t = 1: reflexão completa).
 */
export function Banda({ conjunto, eixo, cor, t = 0, desloc = 0 }: { conjunto: Conjunto; eixo: 'x' | 'y'; cor: string; t?: number; desloc?: number }) {
  const { view, toPx } = usePlot()
  const [L, H] = limites(view)
  const ponto = (s: number) => toPx(...(eixo === 'x' ? refletir(s, 0, t) : refletir(0, s, t)))
  return (
    <g>
      {conjunto.map((i, k) => {
        const lo = Math.max(i.lo, L)
        const hi = Math.min(i.hi, H)
        if (hi < lo) return null
        const [x1, y1] = ponto(lo)
        const [x2, y2] = ponto(hi)
        const len = Math.hypot(x2 - x1, y2 - y1)
        // normal em px para afastar faixas sobrepostas
        const nx = len > 0 ? (-(y2 - y1) / len) * desloc : eixo === 'x' ? 0 : desloc
        const ny = len > 0 ? ((x2 - x1) / len) * desloc : eixo === 'x' ? desloc : 0
        const extremos: [number, number, boolean][] = []
        if (Number.isFinite(i.lo)) extremos.push([x1, y1, i.loF])
        if (Number.isFinite(i.hi) && i.hi !== i.lo) extremos.push([x2, y2, i.hiF])
        return (
          <g key={k}>
            {len > 0 && <line x1={x1 + nx} y1={y1 + ny} x2={x2 + nx} y2={y2 + ny} stroke={cor} strokeWidth={8} opacity={0.4} />}
            {extremos.map(([px, py, fechado], j) => (
              <circle key={j} cx={px + nx} cy={py + ny} r={5} fill={fechado ? cor : 'var(--plot-bg)'} stroke={cor} strokeWidth={2.5} />
            ))}
          </g>
        )
      })}
    </g>
  )
}

/** Imagem do gráfico de f pela reflexão em y = x, a meio caminho t. */
export function CurvaRefletida({ f, t, cor = 'var(--roxo)', espessura = 3, tracejado }: { f: Fn; t: number; cor?: string; espessura?: number; tracejado?: boolean }) {
  const { view, largura, toPx } = usePlot()
  const segs = useMemo(() => {
    const [L, H] = limites(view)
    const span = H - L
    const yC = (y: number) => Math.min(H + span, Math.max(L - span, y))
    return amostrar(f, L, H, (largura * (H - L)) / (view.xMax - view.xMin), span).map(s => s.map(([x, y]) => [x, yC(y)] as [number, number]))
  }, [f, view, largura])
  const d = useMemo(
    () =>
      segs
        .map(s =>
          s
            .map(([x, y], i) => {
              const [px, py] = toPx(...refletir(x, y, t))
              return (i ? 'L' : 'M') + px.toFixed(1) + ',' + py.toFixed(1)
            })
            .join(''),
        )
        .join(''),
    [segs, t, toPx],
  )
  return <path d={d} fill="none" stroke={cor} strokeWidth={espessura} strokeDasharray={tracejado ? '8 6' : undefined} strokeLinejoin="round" strokeLinecap="round" className="traco" />
}

/** Reta y = x (bissetriz dos quadrantes ímpares). */
export function Bissetriz() {
  const { view, toPx } = usePlot()
  const [L, H] = limites(view)
  const [x1, y1] = toPx(L, L)
  const [x2, y2] = toPx(H, H)
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--muted)" strokeWidth={2} strokeDasharray="3 6" strokeLinecap="round" />
}

/** Pequeno esquadro (ângulo reto) em M entre a direção de y = x e a de PP′. */
export function AnguloReto({ x, y }: { x: number; y: number }) {
  const { toPx } = usePlot()
  const [px, py] = toPx(x, y)
  const s = 9
  // direções em px: bissetriz (1,−1)/√2 e perpendicular (1,1)/√2 (eixo y do ecrã aponta para baixo)
  const u: [number, number] = [s / Math.SQRT2, -s / Math.SQRT2]
  const v: [number, number] = [s / Math.SQRT2, s / Math.SQRT2]
  const d = `M${px + u[0]},${py + u[1]} L${px + u[0] + v[0]},${py + u[1] + v[1]} L${px + v[0]},${py + v[1]}`
  return <path d={d} fill="none" stroke="var(--muted)" strokeWidth={1.5} />
}

/** Anima um valor de `de` até `para` (respeita "reduzir movimento"). */
export function animar(de: number, para: number, ms: number, aplica: (v: number) => void): () => void {
  const reduz = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (reduz) {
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
