import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { Plot } from '../../../plot/Plot'
import type { Janela } from '../../../plot/Plot'
import { Assintota, Camada, Curva, Ponto, PontoArrastavel, Rotulo } from '../../../plot/primitives'
import { Cartao, Legenda, Propriedades } from '../../../ui/Cartao'
import { Slider } from '../../../ui/Slider'
import { Tex } from '../../../ui/Tex'
import { fmtTex } from '../../../math/format'
import { avaliar, deChave, fantasma, LIM, paramsEtapa, passos, pontoChave, pontoPartida, pontosNotaveis } from './familia'
import type { Params, TipoFamilia } from './familia'
import { baseTex, logTex, perto, pontoTex, texExp, texLog } from './texto'
import { useConstrucao } from './useConstrucao'
import { CartaoConstrucao } from './CartaoConstrucao'
import { Grelha, SliderBase } from './ui'

/** Seta de (x1, y1) para (x2, y2), encurtada no fim para não tapar o ponto. */
export function SetaCurta({ x1, y1, x2, y2, cor = 'var(--laranja)', folga = 13 }: { x1: number; y1: number; x2: number; y2: number; cor?: string; folga?: number }) {
  return (
    <Camada>
      {({ toPx }) => {
        const [a, b] = toPx(x1, y1)
        const [c, d] = toPx(x2, y2)
        const L = Math.hypot(c - a, d - b)
        if (!(L > folga + 8) || ![a, b, c, d].every(Number.isFinite)) return null
        const ux = (c - a) / L
        const uy = (d - b) / L
        const ex = c - ux * folga
        const ey = d - uy * folga
        const ang = Math.atan2(uy, ux)
        const k = 10
        return (
          <g opacity={0.85}>
            <line x1={a + ux * 6} y1={b + uy * 6} x2={ex} y2={ey} stroke={cor} strokeWidth={2} strokeDasharray="5 5" className="traco" />
            <path d={`M${ex},${ey} L${ex - k * Math.cos(ang - 0.45)},${ey - k * Math.sin(ang - 0.45)} L${ex - k * Math.cos(ang + 0.45)},${ey - k * Math.sin(ang + 0.45)} z`} fill={cor} />
          </g>
        )
      }}
    </Camada>
  )
}

/** Expressão TeX da família (2.º membro). */
export const texFamilia = (tipo: TipoFamilia, p: Params) => (tipo === 'exp' ? texExp(p) : texLog(p))
/** y = aˣ ou y = logₐ x. */
export const texPartida = (tipo: TipoFamilia, a: number) => (tipo === 'exp' ? `y=${baseTex(a)}^{x}` : `y=${logTex(a)} x`)

/** Desenho comum: função de partida, assíntota, função, P arrastável, pontos notáveis. */
export function GraficoFamilia({ tipo, p, setP, view, mostrado, inicioEtapa, notaveis = true, children, arrastavel = true }: { tipo: TipoFamilia; p: Params; setP?: (p: Params) => void; view: Janela; mostrado?: Params; inicioEtapa?: Params | null; notaveis?: boolean; children?: ReactNode; arrastavel?: boolean }) {
  const pm = mostrado ?? p
  const f = useMemo(() => (x: number) => avaliar(tipo, pm, x), [tipo, pm.a, pm.b, pm.c, pm.d]) // eslint-disable-line react-hooks/exhaustive-deps
  const pi = inicioEtapa
  const fIni = useMemo(() => (pi ? (x: number) => avaliar(tipo, pi, x) : null), [tipo, pi?.a, pi?.b, pi?.c, pi?.d]) // eslint-disable-line react-hooks/exhaustive-deps
  const g = useMemo(() => fantasma(tipo, p.a), [tipo, p.a])
  const [kx, ky] = pontoChave(tipo, pm)
  const [ox, oy] = pontoPartida(tipo)
  const pts = notaveis ? pontosNotaveis(tipo, p).filter(t => !(perto(t.x, kx, 1e-6) && perto(t.y, ky, 1e-6))) : []
  return (
    <Plot view={view} altura={470} ariaLabel={`Gráfico de f(x) = ${tipo === 'exp' ? 'b·a^(x−c) + d' : 'b·logₐ(x−c) + d'}`}>
      <Curva f={g} cor="var(--muted)" espessura={2} tracejado opacidade={0.75} />
      {fIni && <Curva f={fIni} cor="var(--azul)" espessura={2.5} opacidade={0.28} />}
      {tipo === 'exp' ? <Assintota h={pm.d} rotulo={`y=${fmtTex(pm.d, 2)}`} /> : <Assintota v={pm.c} rotulo={`x=${fmtTex(pm.c, 2)}`} />}
      <Curva f={f} espessura={3.5} />
      {children}
      <Ponto x={ox} y={oy} oco cor="var(--muted)" r={5} />
      <SetaCurta x1={ox} y1={oy} x2={kx} y2={ky} />
      {pts.map(t =>
        t.qual === 'zero' ? (
          <g key="z">
            <Ponto x={t.x} y={0} r={5.5} />
            <Rotulo x={t.x} y={0} tex={pontoTex(t.x, 0)} cor="var(--azul)" dx={0} dy={22} ancora="meio" />
          </g>
        ) : (
          <g key="oy">
            <Ponto x={0} y={t.y} r={5.5} />
            <Rotulo x={0} y={t.y} tex={pontoTex(0, t.y)} cor="var(--azul)" dx={-10} dy={0} ancora="fim" />
          </g>
        ),
      )}
      {arrastavel && setP ? (
        <PontoArrastavel x={kx} y={ky} onChange={(x, y) => setP(deChave(tipo, p, x, y))} rotulo="P" ariaLabel="Ponto P: arrasta para mudar c e d" />
      ) : (
        <Ponto x={kx} y={ky} cor="var(--laranja)" r={7} rotulo="P" />
      )}
    </Plot>
  )
}

/** Sliders a, b, c, d (a ≠ 1, b ≠ 0). */
export function PainelParametros({ tipo, p, setP }: { tipo: TipoFamilia; p: Params; setP: (p: Params) => void }) {
  return (
    <>
      <SliderBase tipo={tipo} a={p.a} onChange={a => setP({ ...p, a })} />
      <Slider rotulo="b" valor={p.b} min={-LIM} max={LIM} passo={0.1} evitar={[0]} onChange={b => setP({ ...p, b })} />
      <Slider rotulo="c" valor={p.c} min={-LIM} max={LIM} passo={0.1} onChange={c => setP({ ...p, c })} />
      <Slider rotulo="d" valor={p.d} min={-LIM} max={LIM} passo={0.1} onChange={d => setP({ ...p, d })} />
    </>
  )
}

export function LegendaFamilia({ tipo, p, extra = [] }: { tipo: TipoFamilia; p: Params; extra?: [string, ReactNode][] }) {
  return (
    <Legenda
      itens={[
        ['var(--azul)', <Tex key="f">{`f(x)=${texFamilia(tipo, p)}`}</Tex>],
        ['var(--muted)', <span key="g"><Tex>{texPartida(tipo, p.a)}</Tex> (tracejado)</span>],
        ['var(--vermelho)', tipo === 'exp' ? 'assíntota horizontal' : 'assíntota vertical'],
        ['var(--laranja)', tipo === 'exp' ? 'P: imagem de (0, 1); arrasta-o' : 'P: imagem de (1, 0); arrasta-o'],
        ...extra,
      ]}
    />
  )
}

/** Laboratório completo de uma família (exponencial ou logarítmica). */
export function LabFamilia({ tipo, p, setP, view, linhas, partida, extra }: { tipo: TipoFamilia; p: Params; setP: (p: Params) => void; view: Janela; linhas: [ReactNode, ReactNode][]; partida: Params; extra?: ReactNode }) {
  const c = useConstrucao(passos(tipo, p).map(s => s.aplica))
  const mostrado = c.ativo ? paramsEtapa(p, c.etapa, c.s) : p
  const inicio = c.ativo && c.etapa > 0 ? paramsEtapa(p, c.etapa, 0) : null
  const muda = (q: Params) => {
    if (c.ativo) c.sair()
    setP(q)
  }
  return (
    <Grelha
      graf={
        <>
          <GraficoFamilia tipo={tipo} p={p} setP={muda} view={view} mostrado={mostrado} inicioEtapa={inicio} notaveis={!c.ativo} arrastavel={!c.ativo} />
          <LegendaFamilia tipo={tipo} p={p} />
        </>
      }
      ctrl={
        <>
          <Cartao titulo="Parâmetros">
            <div className="lab-expr">
              <Tex>{`f(x)=${texFamilia(tipo, p)}`}</Tex>
            </div>
            <PainelParametros tipo={tipo} p={p} setP={muda} />
            <div className="linha-btns">
              <button className="btn" onClick={() => muda(partida)}>
                Repor
              </button>
            </div>
          </Cartao>
          <Cartao titulo="Propriedades" etiqueta="ao vivo">
            <Propriedades linhas={linhas} />
          </Cartao>
        </>
      }
      extra={
        <>
          <CartaoConstrucao tipo={tipo} p={p} c={c} />
          {extra}
        </>
      }
    />
  )
}
