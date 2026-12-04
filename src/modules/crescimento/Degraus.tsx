import { usePlot } from '../../plot/Plot'
import { Ponto, Rotulo, Segmento } from '../../plot/primitives'

/**
 * Pontos (n, yₙ) ligados por "degraus": avança-se 1 na horizontal e sobe-se (ou desce-se)
 * até ao termo seguinte. A seta vertical leva o rótulo da operação ("+k", "×a", "÷2").
 */
export function Degraus({ xs, ys, cor, rotulo, rotulos = true }: { xs: number[]; ys: number[]; cor: string; rotulo: (i: number) => string; rotulos?: boolean }) {
  const { toPx } = usePlot()
  const out = []
  for (let i = 0; i + 1 < ys.length; i++) {
    const [x0, y0, x1, y1] = [xs[i], ys[i], xs[i + 1], ys[i + 1]]
    if (![y0, y1].every(Number.isFinite)) continue
    const alturaPx = Math.abs(toPx(x1, y1)[1] - toPx(x1, y0)[1])
    // com degraus estreitos, rotula só alguns (a operação é sempre a mesma)
    const larguraPx = Math.abs(toPx(x1, y0)[0] - toPx(x0, y0)[0])
    const cada = Math.max(1, Math.ceil(38 / Math.max(larguraPx, 1)))
    const comRotulo = rotulos && i % cada === 0
    out.push(
      <g key={i}>
        <Segmento x1={x0} y1={y0} x2={x1} y2={y0} cor="var(--muted)" espessura={1.5} tracejado />
        <Segmento x1={x1} y1={y0} x2={x1} y2={y1} cor={cor} espessura={2.5} seta={alturaPx > 14} />
        {comRotulo && <Rotulo x={x1} y={(y0 + y1) / 2} tex={rotulo(i)} cor={cor} dx={-6} dy={0} ancora="fim" />}
      </g>,
    )
  }
  return (
    <>
      {out}
      {ys.map((y, i) => (
        <Ponto key={'p' + i} x={xs[i]} y={y} cor={cor} r={5} />
      ))}
    </>
  )
}
