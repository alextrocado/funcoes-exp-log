import { useCallback, useMemo, useState } from 'react'
import { Plot } from '../../plot/Plot'
import { Camada, Curva, Ponto, PontoArrastavel, Regiao, Reta, RetaV, Rotulo, Segmento } from '../../plot/primitives'
import { Cartao, Duas, Legenda, Propriedades } from '../../ui/Cartao'
import { Slider } from '../../ui/Slider'
import { Tex } from '../../ui/Tex'
import { Explora } from '../../ui/Explora'
import { Desafio } from '../../ui/Desafio'
import { fmt, fmtTex } from '../../math/format'
import { coincidem, declive, distanciaMax, lerNumero } from './matematica'

const VISTA = { xMin: -3, xMax: 2.7, yMin: -1, yMax: 9.2 }
const X_MIN = -2.8
const X_MAX = 2.4
const prende = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
/** distância máxima para a = 2 (usada para a escala da barra) */
const D_REF = 4 * (1 - Math.LN2)

const KS = [2, 3, 4, 5, 7, 10]

export default function ProcuraE() {
  const [a, setA] = useState(2)
  const [x0, setX0] = useState(1)
  const [verDerivada, setVerDerivada] = useState(true)
  const [rasto, setRasto] = useState(false)
  const [pontos, setPontos] = useState<[number, number][]>([])

  const f = useCallback((x: number) => Math.pow(a, x), [a])
  const df = useCallback((x: number) => declive(a, x), [a])
  const y0 = f(x0)
  const m = df(x0)
  const k = m / y0
  const { d, x: xd } = useMemo(() => distanciaMax(a), [a])
  const achou = coincidem(a)

  const mudaA = (v: number) => {
    setA(prende(Math.round(v * 1000) / 1000, 2, 3))
    setPontos([])
  }
  const moveP = (nx: number) => {
    const x = prende(nx, X_MIN, X_MAX)
    setX0(x)
    if (rasto) setPontos(p => [...p.slice(-200), [x, declive(a, x)]])
  }

  const pct = Math.min(100, Math.sqrt(d / D_REF) * 100)
  const derivAcima = k > 1
  // rótulos das curvas: o de f por cima, o da derivada do outro lado
  const xr = 1.85

  // ---------- desafio 2: declive em x = ln k ----------
  const [iK, setIK] = useState(0)
  const [resp, setResp] = useState('')
  const kAlvo = KS[iK]

  const grafico = (
    <>
      <Plot view={VISTA} altura={500} ariaLabel="Gráfico de y = a elevado a x e da sua derivada">
        {verDerivada && <Regiao f={f} g={df} a={-2} b={2} cor="var(--rosa)" opacidade={0.12} />}
        <RetaV x={-2} cor="var(--muted)" espessura={1} />
        <RetaV x={2} cor="var(--muted)" espessura={1} />
        <Curva f={f} espessura={5} />
        {verDerivada && <Curva f={df} cor="var(--roxo)" espessura={3} tracejado />}
        {verDerivada && !achou && <Segmento x1={xd} y1={f(xd)} x2={xd} y2={df(xd)} cor="var(--rosa)" espessura={4} />}
        {verDerivada && !achou && <Rotulo x={xd} y={(f(xd) + df(xd)) / 2} tex="d_{\text{máx}}" cor="var(--rosa)" dx={-10} dy={0} ancora="fim" />}
        <Rotulo x={xr} y={f(xr)} tex="y=a^x" cor="var(--azul)" dx={-14} dy={derivAcima ? 16 : -16} ancora="fim" />
        {verDerivada && (
          <Rotulo x={xr} y={df(xr)} tex={achou ? "y=(a^x)'=a^x" : "y=(a^x)'"} cor="var(--roxo)" dx={-14} dy={achou ? 34 : derivAcima ? -16 : 16} ancora="fim" />
        )}
        {rasto && (
          <Camada>
            {({ toPx }) =>
              pontos.map(([px, py], i) => {
                const [u, v] = toPx(px, py)
                return <circle key={i} cx={u} cy={v} r={3.2} fill="var(--roxo)" opacity={0.75} />
              })
            }
          </Camada>
        )}
        <Reta x0={x0} y0={y0} declive={m} />
        <Segmento x1={x0} y1={y0} x2={x0 + 1} y2={y0} cor="var(--verde)" espessura={2} tracejado />
        <Segmento x1={x0 + 1} y1={y0} x2={x0 + 1} y2={y0 + m} cor="var(--verde)" espessura={3} />
        <Rotulo x={x0 + 0.5} y={y0} tex="1" cor="var(--verde)" dx={0} dy={14} ancora="meio" />
        <Rotulo x={x0 + 1} y={y0 + m / 2} tex="m" cor="var(--verde)" dx={6} dy={0} />
        <Segmento x1={x0} y1={y0} x2={x0} y2={m} cor="var(--roxo)" espessura={1.5} tracejado />
        <Ponto x={x0} y={m} cor="var(--roxo)" r={6} rotulo="(x_0,\,m)" rdx={10} rdy={m > y0 ? -16 : 16} />
        <PontoArrastavel x={x0} y={y0} onChange={nx => moveP(nx)} restringir={nx => { const x = prende(nx, X_MIN, X_MAX); return [x, f(x)] }} rotulo="P" ariaLabel="Ponto P no gráfico de y = a elevado a x" />
      </Plot>
      <Legenda
        itens={[
          ['var(--azul)', <>gráfico de <Tex>{'f(x)=a^x'}</Tex></>],
          ['var(--roxo)', <>gráfico da derivada <Tex>{"f'"}</Tex> (declives das tangentes)</>],
          ['var(--verde)', 'tangente em P'],
          ['var(--laranja)', 'P (arrasta)'],
          ['var(--rosa)', <>distância entre as curvas em <Tex>{'[-2,\\,2]'}</Tex></>],
        ]}
      />
    </>
  )

  const lateral = (
    <>
      <Cartao titulo="A base a">
        <Slider rotulo="a" valor={a} min={2} max={3} passo={0.001} onChange={mudaA} formato={v => fmt(v, 3)} />
        <div className="ne-ajuste" role="group" aria-label="Ajuste fino de a">
          <button className="btn" onClick={() => mudaA(a - 0.01)}>−0,01</button>
          <button className="btn" onClick={() => mudaA(a - 0.001)}>−0,001</button>
          <button className="btn" onClick={() => mudaA(a + 0.001)}>+0,001</button>
          <button className="btn" onClick={() => mudaA(a + 0.01)}>+0,01</button>
        </div>
        <Propriedades
          linhas={[
            ['Função', <Tex>{`f(x)=${fmtTex(a, 3)}^{\\,x}`}</Tex>],
            ['Ponto P', <Tex>{`(${fmtTex(x0)};\\ ${fmtTex(y0)})`}</Tex>],
            ['Declive da tangente em P', <Tex>{`m\\approx ${fmtTex(m, 3)}`}</Tex>],
            [<>Comparação</>, <Tex>{`m ${Math.abs(k - 1) < 5e-4 ? '\\approx' : k < 1 ? '<' : '>'} f(x_0)`}</Tex>],
            [<>Quociente <Tex>{'\\dfrac{m}{f(x_0)}'}</Tex></>, <Tex>{fmtTex(k, 4)}</Tex>],
            [
              <>Distância máxima em <Tex>{'[-2,\\,2]'}</Tex></>,
              <>
                <Tex>{fmtTex(d, 3)}</Tex>
                <div className="ne-barra" aria-hidden>
                  <i style={{ width: pct + '%', background: achou ? 'var(--verde)' : 'var(--rosa)' }} />
                </div>
              </>,
            ],
          ]}
        />
        <div className={'destaque ne-estado' + (achou ? ' ok' : '')} role="status">
          {achou ? (
            <>
              <b>As duas curvas coincidem!</b> Para <Tex>{`a\\approx ${fmtTex(a, 3)}`}</Tex> o gráfico da derivada fica em cima do gráfico de <Tex>{'f'}</Tex>.
            </>
          ) : (
            <>Procura o valor de <Tex>{'a'}</Tex> em que o gráfico de <Tex>{"f'"}</Tex> coincide com o de <Tex>{'f'}</Tex>.</>
          )}
        </div>
        <div className="ne-checks">
          <label className="ne-check">
            <input type="checkbox" checked={verDerivada} onChange={e => setVerDerivada(e.target.checked)} />
            Mostrar o gráfico da derivada
          </label>
          <label className="ne-check">
            <input
              type="checkbox"
              checked={rasto}
              onChange={e => {
                setRasto(e.target.checked)
                setPontos([])
              }}
            />
            Deixar rasto dos pontos <Tex>{'(x_0,\\,m)'}</Tex>
          </label>
        </div>
      </Cartao>
    </>
  )

  return (
    <>
      <Duas grafico={grafico} lateral={lateral} />
      <div className="ne-baixo">
        <div className="pilha">
          <Explora
            perguntas={[
              {
                pergunta: (
                  <p>
                    Põe <Tex>{'a=2'}</Tex> e arrasta o ponto P ao longo do gráfico. Em cada ponto, compara o declive da tangente, <Tex>{'m'}</Tex>, com a ordenada do ponto,{' '}
                    <Tex>{'f(x_0)'}</Tex>.
                  </p>
                ),
                opcoes: [
                  <>O declive é sempre menor do que a ordenada.</>,
                  <>O declive é sempre maior do que a ordenada.</>,
                  <>Depende do ponto.</>,
                ],
                correta: 0,
                conclusao: (
                  <p>
                    Para <Tex>{'a=2'}</Tex>, o gráfico da derivada fica sempre <b>abaixo</b> do gráfico de <Tex>{'f'}</Tex>: a função cresce, mas «mais devagar do que o seu próprio valor».
                  </p>
                ),
              },
              {
                pergunta: (
                  <p>
                    Agora põe <Tex>{'a=3'}</Tex> e volta a arrastar P. E agora?
                  </p>
                ),
                opcoes: [<>O declive é sempre menor do que a ordenada.</>, <>O declive é sempre maior do que a ordenada.</>, <>São sempre iguais.</>],
                correta: 1,
                conclusao: (
                  <p>
                    Para <Tex>{'a=3'}</Tex>, o gráfico da derivada fica sempre <b>acima</b> do de <Tex>{'f'}</Tex>. Como com <Tex>{'a=2'}</Tex> fica abaixo, deve haver uma base entre 2 e 3 em que as duas curvas coincidem.
                  </p>
                ),
              },
              {
                pergunta: (
                  <p>
                    Escolhe um valor de <Tex>{'a'}</Tex> e observa o quociente <Tex>{'m/f(x_0)'}</Tex> enquanto arrastas P. O que acontece?
                  </p>
                ),
                opcoes: [<>Muda de ponto para ponto.</>, <>É sempre o mesmo: só depende de <Tex>{'a'}</Tex>.</>, <>É sempre igual a 1.</>],
                correta: 1,
                conclusao: (
                  <p>
                    O quociente é constante: <Tex>{"(a^x)'=k\\cdot a^x"}</Tex>, com <Tex>{'k'}</Tex> a depender só da base (<Tex>{'k\\approx0{,}693'}</Tex> para <Tex>{'a=2'}</Tex>,{' '}
                    <Tex>{'k\\approx1{,}099'}</Tex> para <Tex>{'a=3'}</Tex>). As curvas coincidem quando <Tex>{'k=1'}</Tex>.
                  </p>
                ),
              },
              {
                pergunta: (
                  <p>
                    Usa o cursor e os botões de ajuste fino para pôr <Tex>{'k=1'}</Tex> (distância máxima quase nula). Que base encontras?
                  </p>
                ),
                opcoes: [<Tex>{'a\\approx2{,}500'}</Tex>, <Tex>{'a\\approx2{,}718'}</Tex>, <Tex>{'a\\approx2{,}828'}</Tex>, <Tex>{'a\\approx2{,}999'}</Tex>],
                correta: 1,
                conclusao: (
                  <>
                    <p>
                      Essa base é o <b>número de Euler</b>, <Tex>{'e=2{,}718\\,281\\,828\\ldots'}</Tex> É a <b>única</b> base em que o gráfico de <Tex>{'a^x'}</Tex> coincide com o da sua derivada:
                    </p>
                    <Tex bloco>{"(e^x)'=e^x"}</Tex>
                    <p>
                      Em geral, <Tex>{"(a^x)'=a^x\\ln a"}</Tex>: o quociente que observaste é <Tex>{'k=\\ln a'}</Tex>, e <Tex>{'\\ln e=1'}</Tex>.
                    </p>
                  </>
                ),
              },
            ]}
          />
        </div>
        <div className="pilha">
          <Desafio
            titulo="Desafio 1 — Encontra a base"
            verificar={() =>
              achou
                ? { ok: true, dica: `Com a = ${fmt(a, 3)} as curvas coincidem. A base procurada é o número e = 2,71828… e (eˣ)′ = eˣ.` }
                : { ok: false, dica: derivAcima ? 'O gráfico da derivada ainda fica acima do de f: diminui a.' : 'O gráfico da derivada ainda fica abaixo do de f: aumenta a.' }
            }
          >
            <p>
              Ajusta <Tex>{'a'}</Tex> até o gráfico da derivada (roxo) ficar em cima do gráfico de <Tex>{'f'}</Tex> (azul) em todo o intervalo <Tex>{'[-2,\\,2]'}</Tex>. Depois verifica.
            </p>
          </Desafio>
          <Desafio
            titulo="Desafio 2 — Declive sem contas"
            onNovo={() => {
              setIK((iK + 1 + Math.floor(Math.random() * (KS.length - 1))) % KS.length)
              setResp('')
            }}
            verificar={() => {
              const v = lerNumero(resp)
              if (Number.isNaN(v)) return { ok: false, dica: 'Escreve um número (por exemplo 2,5 ou 5/2).' }
              if (Math.abs(v - kAlvo) < 0.01) return { ok: true, dica: <>Para a base e, o declive da tangente é a ordenada do ponto: <Tex>{`e^{\\ln ${kAlvo}} = ${kAlvo}`}</Tex>.</> }
              return { ok: false, dica: `Para y = eˣ, o declive da tangente é igual à ordenada do ponto. Quanto vale e elevado a ln ${kAlvo}?` }
            }}
          >
            <p>
              Qual é o declive da reta tangente ao gráfico de <Tex>{'y=e^x'}</Tex> no ponto de abcissa <Tex>{`x=\\ln ${kAlvo}`}</Tex>?
            </p>
            <input className="ne-input" inputMode="decimal" aria-label="Declive da tangente" placeholder="declive" value={resp} onChange={e => setResp(e.target.value)} />
          </Desafio>
        </div>
      </div>
    </>
  )
}
