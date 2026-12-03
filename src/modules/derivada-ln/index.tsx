import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Plot } from '../../plot/Plot'
import { Camada, Curva, Ponto, PontoArrastavel, Reta, Rotulo, Segmento } from '../../plot/primitives'
import { Cartao, Duas, Legenda, Propriedades } from '../../ui/Cartao'
import { Slider } from '../../ui/Slider'
import { Tex } from '../../ui/Tex'
import { Explora } from '../../ui/Explora'
import { Desafio } from '../../ui/Desafio'
import { fmt, fmtTex } from '../../math/format'
import { porSlug } from '../registry'
import { lerNumero } from '../numero-e/matematica'
import { declives, ordenadaOrigemTangente, refletir, tangentePelaOrigem } from './matematica'
import './estilo.css'

const VISTA = { xMin: -2.5, xMax: 6.5, yMin: -1.6, yMax: 4.4 }
const X_MIN = 0.2
const X_MAX = 4
const prende = (v: number) => Math.min(X_MAX, Math.max(X_MIN, v))
const exp = Math.exp
const ln = Math.log
const inv = (x: number) => (x > 0 ? 1 / x : NaN)

/** Texto das AE (pág. 26): passos 1 a 6 da construção, sem a numeração. */
const TEXTO_AE: string[] = (porSlug('derivada-ln')?.ae.acoes ?? []).slice(1).map(s => s.replace(/^\d\.\s*/, ''))

const TITULOS = ['Refletir eˣ em y = x', 'Pontos simétricos', 'Tangentes simétricas', 'm · m′ = 1', 'm′ = x', '(ln x)′ = 1/x']

const X0S = [2, 4, 5, 0.5, 0.25, 10]

export default function DerivadaLn() {
  const [passo, setPasso] = useState(1)
  const [x, setX] = useState(2)
  const [t, setT] = useState(1)
  const [animando, setAnimando] = useState(false)
  const raf = useRef(0)

  const lx = ln(x)
  const { m, mLinha, produto } = declives(x)

  // ---------- animação da reflexão (mostra a matemática: cada (a, b) vai para (b, a)) ----------
  useEffect(() => {
    if (!animando) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setT(1)
      setAnimando(false)
      return
    }
    const ini = performance.now()
    const dur = 1800
    const tick = (agora: number) => {
      const p = Math.min(1, (agora - ini) / dur)
      setT(p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2)
      if (p < 1) raf.current = requestAnimationFrame(tick)
      else setAnimando(false)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [animando])

  // ---------- ← → mudam de passo ----------
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement
      if (alvo.closest('input, textarea, select, [role="slider"]')) return
      if (e.key === 'ArrowRight') setPasso(p => Math.min(6, p + 1))
      if (e.key === 'ArrowLeft') setPasso(p => Math.max(1, p - 1))
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])

  const irPara = (p: number) => {
    setPasso(p)
    if (p !== 1) {
      setAnimando(false)
      setT(1)
    }
  }

  const refletido = passo > 1 || t >= 1
  const verLinha = passo >= 2
  const verTangentes = passo >= 3
  const verTriangulos = passo >= 4
  const verMx = passo >= 5
  const ver1x = passo >= 6

  // ---------- desafios ----------
  const [iX0, setIX0] = useState(0)
  const [resp, setResp] = useState('')
  const x0 = X0S[iX0]

  const grafico = (
    <>
      <Plot view={VISTA} altura={540} mesmaEscala ariaLabel="Gráficos de e elevado a x e de ln x, simétricos em relação a y = x">
        <Reta x0={0} y0={0} declive={1} cor="var(--muted)" espessura={1.5} tracejado />
        <Rotulo x={3.9} y={3.9} tex="y=x" cor="var(--muted)" dx={-10} dy={-14} ancora="fim" />
        <Curva f={exp} cor="var(--roxo)" espessura={3.5} />
        <Rotulo x={1.25} y={exp(1.25)} tex="f(x)=e^x" cor="var(--roxo)" dx={-12} dy={-4} ancora="fim" />
        {refletido ? (
          <>
            <Curva f={ln} cor="var(--azul)" espessura={4} dominio={[0, Infinity]} />
            <Rotulo x={5.6} y={ln(5.6)} tex="g(x)=\ln x" cor="var(--azul)" dx={0} dy={18} ancora="meio" />
          </>
        ) : (
          <Camada>
            {({ toPx }) => {
              let d = ''
              for (let i = 0; i <= 260; i++) {
                const s = -6 + (8.3 * i) / 260
                const [u, v] = toPx(...refletir(t, s, exp(s)))
                d += (i ? 'L' : 'M') + u.toFixed(1) + ',' + v.toFixed(1)
              }
              return (
                <>
                  {[-1, 0, 0.6, 1.2].map(s => {
                    const [a, b] = toPx(s, exp(s))
                    const [c, e] = toPx(...refletir(t, s, exp(s)))
                    return (
                      <g key={s}>
                        <line x1={a} y1={b} x2={c} y2={e} stroke="var(--muted)" strokeWidth={1.5} strokeDasharray="4 4" />
                        <circle cx={c} cy={e} r={4.5} fill="var(--azul)" />
                      </g>
                    )
                  })}
                  <path d={d} fill="none" stroke="var(--azul)" strokeWidth={4} strokeLinecap="round" opacity={0.85} />
                </>
              )
            }}
          </Camada>
        )}

        {ver1x && (
          <>
            <Curva f={inv} cor="var(--rosa)" espessura={3} dominio={[0, Infinity]} />
            <Rotulo x={0.42} y={1 / 0.42} tex="y=\frac{1}{x}" cor="var(--rosa)" dx={8} dy={0} />
            <Segmento x1={x} y1={lx} x2={x} y2={m} cor="var(--rosa)" espessura={1.5} tracejado />
          </>
        )}

        {verLinha && (
          <>
            <Segmento x1={x} y1={lx} x2={lx} y2={x} cor="var(--muted)" espessura={1.5} tracejado />
            <Camada>
              {({ toPx }) => {
                const M = (x + lx) / 2
                const [mx, my] = toPx(M, M)
                const [px, py] = toPx(x, lx)
                const dp = Math.hypot(px - mx, py - my)
                if (dp < 14) return <circle cx={mx} cy={my} r={3.5} fill="var(--muted)" />
                const u2 = [(px - mx) / dp, (py - my) / dp]
                const u1 = [Math.SQRT1_2, -Math.SQRT1_2]
                const a = 10
                return (
                  <>
                    <path
                      d={`M${mx + a * u1[0]},${my + a * u1[1]} L${mx + a * u1[0] + a * u2[0]},${my + a * u1[1] + a * u2[1]} L${mx + a * u2[0]},${my + a * u2[1]}`}
                      fill="none"
                      stroke="var(--muted)"
                      strokeWidth={1.5}
                    />
                    <circle cx={mx} cy={my} r={3.5} fill="var(--muted)" />
                  </>
                )
              }}
            </Camada>
          </>
        )}

        {verTangentes && (
          <>
            <Reta x0={x} y0={lx} declive={m} />
            <Reta x0={lx} y0={x} declive={mLinha} tracejado />
          </>
        )}

        {verTriangulos && (
          <>
            <Segmento x1={x} y1={lx} x2={x + 1} y2={lx} cor="var(--verde)" espessura={2} />
            <Segmento x1={x + 1} y1={lx} x2={x + 1} y2={lx + m} cor="var(--verde)" espessura={3} />
            <Rotulo x={x + 0.5} y={lx} tex="1" cor="var(--verde)" dx={0} dy={14} ancora="meio" />
            <Rotulo x={x + 1} y={lx + m / 2} tex="m" cor="var(--verde)" dx={6} dy={0} />
            <Segmento x1={lx} y1={x} x2={lx} y2={x + 1} cor="var(--verde)" espessura={2} />
            <Segmento x1={lx} y1={x + 1} x2={lx + m} y2={x + 1} cor="var(--verde)" espessura={3} />
            <Rotulo x={lx} y={x + 0.5} tex="1" cor="var(--verde)" dx={-6} dy={0} ancora="fim" />
            <Rotulo x={lx + m / 2} y={x + 1} tex="m" cor="var(--verde)" dx={0} dy={-14} ancora="meio" />
          </>
        )}

        {verMx && <Segmento x1={0} y1={x} x2={lx} y2={x} cor="var(--roxo)" espessura={1.5} tracejado />}
        {verLinha && (
          <Ponto
            x={lx}
            y={x}
            cor="var(--laranja)"
            oco
            rotulo={verMx ? "P'(\\ln x,\\,x)\\quad m'=x" : "P'(\\ln x,\\,x)"}
            rdx={verTriangulos ? 14 : 12}
            rdy={verTriangulos ? 22 : -14}
          />
        )}
        {ver1x && <Ponto x={x} y={m} cor="var(--rosa)" r={6} rotulo="\left(x,\,\tfrac1x\right)" rdx={10} rdy={-14} />}
        {refletido && (
          <PontoArrastavel
            x={x}
            y={lx}
            onChange={nx => setX(prende(nx))}
            restringir={nx => {
              const k = prende(nx)
              return [k, ln(k)]
            }}
            rotulo={verLinha ? 'P(x,\\,\\ln x)' : 'P'}
            rdy={18}
            ariaLabel="Ponto P no gráfico de ln x"
          />
        )}
      </Plot>
      <Legenda
        itens={[
          ['var(--roxo)', <>gráfico de <Tex>{'f(x)=e^x'}</Tex></>],
          ['var(--azul)', <>gráfico de <Tex>{'g(x)=\\ln x'}</Tex></>],
          ['var(--muted)', <>bissetriz <Tex>{'y=x'}</Tex></>],
          ...(verTangentes ? ([['var(--verde)', 'tangentes (em f a tracejado)']] as [string, ReactNode][]) : []),
          ...(ver1x ? ([['var(--rosa)', <>gráfico de <Tex>{'y=\\frac1x'}</Tex></>]] as [string, ReactNode][]) : []),
          ['var(--laranja)', 'P (arrasta)'],
        ]}
      />
    </>
  )

  const observacao: ReactNode[] = [
    <>
      Cada ponto <Tex>{'(a,\\,b)'}</Tex> do gráfico de <Tex>{'f'}</Tex> vai para <Tex>{'(b,\\,a)'}</Tex>. A imagem do gráfico de <Tex>{'f(x)=e^x'}</Tex> é o gráfico da sua inversa, <Tex>{'g(x)=\\ln x'}</Tex>.
    </>,
    <>
      Arrasta P. O simétrico de <Tex>{'P(x,\\,\\ln x)'}</Tex> é <Tex>{"P'(\\ln x,\\,x)"}</Tex>, que está no gráfico de <Tex>{'f'}</Tex> porque <Tex>{'e^{\\ln x}=x'}</Tex>. O segmento <Tex>{"PP'"}</Tex> é perpendicular a{' '}
      <Tex>{'y=x'}</Tex> e o seu ponto médio está nessa reta.
    </>,
    <>
      A reflexão leva a tangente ao gráfico de <Tex>{'g'}</Tex> em P (declive <Tex>{'m'}</Tex>) na tangente ao gráfico de <Tex>{'f'}</Tex> em P′ (declive <Tex>{"m'"}</Tex>). Os declives são calculados numericamente.
    </>,
    <>
      O triângulo do declive em P (1 para a direita, <Tex>{'m'}</Tex> para cima) reflete-se num triângulo em P′ com <Tex>{'m'}</Tex> para a direita e 1 para cima. A reflexão troca o avanço horizontal com o vertical:{' '}
      <Tex>{"m'=\\frac1m"}</Tex>, ou seja, <Tex>{"m\\cdot m'=1"}</Tex>.
    </>,
    <>
      Como <Tex>{"(e^x)'=e^x"}</Tex>, o declive da tangente ao gráfico de <Tex>{'f'}</Tex> em P′ é igual à ordenada de P′: <Tex>{"m'=e^{\\ln x}=x"}</Tex>.
    </>,
    <>
      De <Tex>{"m\\cdot m'=1"}</Tex> e <Tex>{"m'=x"}</Tex> vem <Tex>{'m=\\frac1x'}</Tex>. O ponto <Tex>{'(x,\\,m)'}</Tex> percorre o gráfico de <Tex>{'y=\\frac1x'}</Tex> quando arrastas P.
    </>,
  ]

  const linhas: [ReactNode, ReactNode][] = [[<>Ponto P</>, <Tex>{`(${fmtTex(x)};\\ ${fmtTex(lx, 3)})`}</Tex>]]
  if (verLinha) linhas.push([<>Ponto P′</>, <Tex>{`(${fmtTex(lx, 3)};\\ ${fmtTex(x)})`}</Tex>])
  if (verTangentes) {
    linhas.push([<>Declive da tangente a <Tex>{'g'}</Tex> em P</>, <Tex>{`m\\approx ${fmtTex(m, 4)}`}</Tex>])
    linhas.push([<>Declive da tangente a <Tex>{'f'}</Tex> em P′</>, <Tex>{`m'\\approx ${fmtTex(mLinha, 4)}`}</Tex>])
  }
  if (verTriangulos) linhas.push([<Tex>{"m\\cdot m'"}</Tex>, <Tex>{`${fmtTex(m, 4)}\\times ${fmtTex(mLinha, 4)}\\approx ${fmtTex(produto, 4)}`}</Tex>])
  if (verMx) linhas.push([<>Abcissa de P</>, <Tex>{`x=${fmtTex(x)}\\ \\ (=m')`}</Tex>])
  if (ver1x) linhas.push([<Tex>{'\\frac1x'}</Tex>, <Tex>{`${fmtTex(1 / x, 4)}\\ \\ (=m)`}</Tex>])

  const lateral = (
    <>
      <Cartao titulo={`Passo ${passo} de 6 — ${TITULOS[passo - 1]}`}>
        <div className="dl-passos" role="group" aria-label="Passos da construção">
          {TITULOS.map((tt, i) => (
            <button key={i} aria-current={passo === i + 1 ? 'step' : undefined} className={i + 1 < passo ? 'feito' : undefined} aria-label={`Passo ${i + 1}: ${tt}`} onClick={() => irPara(i + 1)}>
              {i + 1}
            </button>
          ))}
        </div>
        <blockquote className="dl-ae">
          <span className="fonte">AE 2023 · passo {passo}</span>
          {TEXTO_AE[passo - 1]}
        </blockquote>
        <p className="dl-obs">{observacao[passo - 1]}</p>
        {passo === 1 && (
          <>
            <Slider rotulo="\text{reflexão}" valor={t} min={0} max={1} passo={0.01} onChange={v => { setAnimando(false); setT(v) }} formato={v => fmt(v * 100, 0) + ' %'} />
            <div className="dl-anima">
              <button className="btn laranja" onClick={() => { setT(0); setAnimando(true) }} disabled={animando}>
                Ver a reflexão
              </button>
            </div>
          </>
        )}
        {ver1x && (
          <div className="destaque dl-conclusao">
            <Tex>{"(\\ln x)'=\\frac{1}{x},\\quad x>0"}</Tex>
          </div>
        )}
        <div className="dl-nav">
          <button className="btn" disabled={passo === 1} onClick={() => irPara(passo - 1)}>
            ← Anterior
          </button>
          <button className="btn primario" disabled={passo === 6} onClick={() => irPara(passo + 1)}>
            Seguinte →
          </button>
        </div>
      </Cartao>
      <Cartao titulo="Valores ao vivo">
        <Slider rotulo="x" valor={x} min={X_MIN} max={X_MAX} passo={0.01} onChange={v => setX(prende(v))} />
        <Propriedades linhas={linhas} />
      </Cartao>
    </>
  )

  const b = ordenadaOrigemTangente(x)

  return (
    <>
      <Duas grafico={grafico} lateral={lateral} />
      <div className="dl-baixo">
        <div className="pilha">
          <Explora
            perguntas={[
              {
                pergunta: (
                  <p>
                    No passo 4, arrasta P para vários sítios. O que acontece ao produto <Tex>{"m\\cdot m'"}</Tex>?
                  </p>
                ),
                opcoes: [<>Aumenta quando x aumenta.</>, <>É sempre 1.</>, <>É sempre 0.</>],
                correta: 1,
                conclusao: (
                  <p>
                    <Tex>{"m\\cdot m'=1"}</Tex> para todo o <Tex>{'x>0'}</Tex>: a reflexão em <Tex>{'y=x'}</Tex> troca o avanço horizontal com o vertical, por isso os declives de tangentes simétricas são inversos um do outro.
                  </p>
                ),
              },
              {
                pergunta: (
                  <p>
                    Observa P′ <Tex>{'=(\\ln x,\\,x)'}</Tex>. Quanto vale o declive <Tex>{"m'"}</Tex> da tangente ao gráfico de <Tex>{'f(x)=e^x'}</Tex> nesse ponto?
                  </p>
                ),
                opcoes: [<Tex>{"m'=\\ln x"}</Tex>, <Tex>{"m'=x"}</Tex>, <Tex>{"m'=\\frac1x"}</Tex>, <Tex>{"m'=e^x"}</Tex>],
                correta: 1,
                conclusao: (
                  <p>
                    Como <Tex>{"(e^x)'=e^x"}</Tex>, o declive em P′ é <Tex>{'e^{\\ln x}=x'}</Tex>: é a ordenada de P′, que é a abcissa de P.
                  </p>
                ),
              },
              {
                pergunta: (
                  <p>
                    Junta as duas descobertas: <Tex>{"m\\cdot m'=1"}</Tex> e <Tex>{"m'=x"}</Tex>. Quanto vale <Tex>{'m'}</Tex>, o declive da tangente ao gráfico de <Tex>{'\\ln x'}</Tex> em P?
                  </p>
                ),
                opcoes: [<Tex>{'m=x'}</Tex>, <Tex>{'m=\\frac1x'}</Tex>, <Tex>{'m=\\ln x'}</Tex>, <Tex>{'m=e^x'}</Tex>],
                correta: 1,
                conclusao: (
                  <>
                    <Tex bloco>{"(\\ln x)'=\\frac{1}{x},\\quad x>0"}</Tex>
                    <p>No passo 6, o ponto <Tex>{'(x,\\,m)'}</Tex> fica sempre em cima do gráfico de <Tex>{'y=\\frac1x'}</Tex>.</p>
                  </>
                ),
              },
              {
                pergunta: <p>Arrasta P de perto do eixo Oy até à direita. Onde é que a tangente ao gráfico de ln x é mais inclinada?</p>,
                opcoes: [<>Perto de <Tex>{'x=0'}</Tex>.</>, <>Para <Tex>{'x'}</Tex> grande.</>, <>A inclinação é sempre a mesma.</>],
                correta: 0,
                conclusao: (
                  <p>
                    O declive <Tex>{'\\frac1x'}</Tex> é muito grande junto a <Tex>{'x=0'}</Tex> e aproxima-se de 0 quando <Tex>{'x\\to+\\infty'}</Tex>. Como <Tex>{'\\frac1x>0'}</Tex>, ln x é sempre crescente, mas cada vez mais devagar.
                  </p>
                ),
              },
            ]}
          />
        </div>
        <div className="pilha">
          <Desafio
            titulo="Desafio 1 — Declive de cabeça"
            onNovo={() => {
              setIX0((iX0 + 1 + Math.floor(Math.random() * (X0S.length - 1))) % X0S.length)
              setResp('')
            }}
            verificar={() => {
              const v = lerNumero(resp)
              if (Number.isNaN(v)) return { ok: false, dica: 'Escreve um número (por exemplo 0,5 ou 1/2).' }
              if (Math.abs(v - 1 / x0) < 0.006) return { ok: true, dica: `(ln x)′ = 1/x, logo o declive é 1/${fmt(x0)} = ${fmt(1 / x0, 3)}.${x0 <= X_MAX ? ` Confirma no gráfico com x = ${fmt(x0)}.` : ''}` }
              if (Math.abs(v - x0) < 0.006) return { ok: false, dica: 'Esse é o declive m′ da tangente ao gráfico de eˣ no ponto simétrico. Em P o declive é o inverso.' }
              return { ok: false, dica: 'Lembra-te da conclusão do passo 6.' }
            }}
          >
            <p>
              Sem calculadora: qual é o declive da reta tangente ao gráfico de <Tex>{'g(x)=\\ln x'}</Tex> no ponto de abcissa <Tex>{`x=${fmtTex(x0)}`}</Tex>?
            </p>
            <input className="dl-input" inputMode="decimal" aria-label="Declive da tangente" placeholder="declive" value={resp} onChange={e => setResp(e.target.value)} />
          </Desafio>
          <Desafio
            titulo="Desafio 2 — A tangente que passa pela origem"
            verificar={() => {
              if (passo < 3) return { ok: false, dica: 'Avança até ao passo 3 para veres a tangente em P.' }
              if (tangentePelaOrigem(x)) return { ok: true, dica: `x ≈ ${fmt(x, 2)}: é o número e! A tangente em (e, 1) tem declive 1/e e passa por (0, 0).` }
              return { ok: false, dica: b > 0 ? 'A tangente corta o eixo Oy acima da origem: move P para a esquerda.' : 'A tangente corta o eixo Oy abaixo da origem: move P para a direita.' }
            }}
          >
            <p>
              A partir do passo 3, arrasta P até a tangente ao gráfico de <Tex>{'g'}</Tex> em P passar pela origem do referencial. Que valor de <Tex>{'x'}</Tex> encontras?
            </p>
          </Desafio>
        </div>
      </div>
    </>
  )
}
