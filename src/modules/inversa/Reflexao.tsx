import { useEffect, useMemo, useRef, useState } from 'react'
import { fmt, fmtTex, relTex } from '../../math/format'
import { Plot } from '../../plot/Plot'
import { Curva, Ponto, PontoArrastavel, RetaV, Segmento } from '../../plot/primitives'
import { Cartao, Duas, Legenda, Propriedades } from '../../ui/Cartao'
import { Desafio } from '../../ui/Desafio'
import { Explora } from '../../ui/Explora'
import { Slider } from '../../ui/Slider'
import { Tex } from '../../ui/Tex'
import { AnguloReto, animar, Banda, Bissetriz, CurvaRefletida, Estado, EscolhaFuncao } from './comum'
import { conjuntoTex, parTex, parTexto } from './conjuntos'
import type { Fn, Funcao, IdGaleria, Minha } from './galeria'
import { funcaoDe, minhaInicial } from './galeria'

const VISTA = { xMin: -5, xMax: 7, yMin: -4, yMax: 6 }
const X_LIM: [number, number] = [-4, 6]

/** abcissa válida para P (dentro do domínio e longe de polos) */
function abcissaValida(fn: Funcao, x: number): number | null {
  let nx = Math.max(X_LIM[0], Math.min(X_LIM[1], Math.round(x * 20) / 20))
  if (fn.polo !== undefined && Math.abs(nx - fn.polo) < 0.2) nx = fn.polo + (nx >= fn.polo ? 0.2 : -0.2)
  const y = fn.f(nx)
  return Number.isFinite(y) ? nx : null
}

function abcissaInicial(fn: Funcao): number {
  for (const x of [1.5, 2, 0.5, 3, -1]) if (abcissaValida(fn, x) === x) return x
  return 1
}

export function Reflexao() {
  const [id, setId] = useState<IdGaleria>('exp2')
  const [minha, setMinha] = useState<Minha>(() => minhaInicial('racional'))
  const fn = useMemo(() => funcaoDe(id, minha), [id, minha])
  const [t, setT] = useState(0)
  const [a, setA] = useState(1.5)
  const pararAnim = useRef<() => void>(() => {})
  useEffect(() => () => pararAnim.current(), [])

  // ao mudar de função, P volta a um ponto válido
  useEffect(() => {
    if (abcissaValida(fn, a) !== a) setA(abcissaInicial(fn))
  }, [fn]) // eslint-disable-line react-hooks/exhaustive-deps

  const b = fn.f(a)
  const okP = Number.isFinite(b)
  const m = (a + b) / 2
  const completo = t > 0.98

  const anima = (para: number) => {
    pararAnim.current()
    pararAnim.current = animar(t, para, 1400 * Math.abs(para - t) + 200, setT)
  }

  const testemunha = !fn.invertivel && fn.testemunha ? fn.testemunha : null
  const xTeste = testemunha ? fn.f(testemunha[0]) : NaN

  const grafico = (
    <>
      <Plot view={VISTA} altura={480} mesmaEscala ariaLabel="Gráfico da função e da sua reflexão na reta y = x">
        <Bissetriz />
        <Banda conjunto={fn.dominio} eixo="x" cor="var(--azul)" />
        <Banda conjunto={fn.contradominio} eixo="y" cor="var(--azul)" />
        {t > 0 && <Banda conjunto={fn.dominio} eixo="x" cor="var(--roxo)" t={t} desloc={10} />}
        {t > 0 && <Banda conjunto={fn.contradominio} eixo="y" cor="var(--roxo)" t={t} desloc={10} />}
        <Curva f={fn.f} />
        {t > 0 && <CurvaRefletida f={fn.f} t={t} />}
        {completo && testemunha && (
          <>
            <RetaV x={xTeste} cor="var(--vermelho)" />
            <Ponto x={xTeste} y={testemunha[0]} cor="var(--vermelho)" r={6} />
            <Ponto x={xTeste} y={testemunha[1]} cor="var(--vermelho)" r={6} />
          </>
        )}
        {okP && (
          <>
            <Segmento x1={a} y1={b} x2={b} y2={a} cor="var(--muted)" tracejado espessura={1.5} />
            {Math.abs(a - b) > 0.3 && <AnguloReto x={m} y={m} />}
            <Ponto x={m} y={m} r={3.5} cor="var(--muted)" />
            <Ponto x={b} y={a} cor="var(--roxo)" r={6.5} rotulo={`P'${relTex(a, b) === '=' ? '' : '\\approx'}${parTex(b, a)}`} rdx={10} rdy={14} />
          </>
        )}
        <PontoArrastavel
          x={a}
          y={okP ? b : 0}
          rotulo={okP ? `P${relTex(a, b) === '=' ? '' : '\\approx'}${parTex(a, b)}` : undefined}
          ariaLabel="Ponto P sobre o gráfico de f"
          restringir={x => {
            const nx = abcissaValida(fn, x)
            return nx === null ? [NaN, NaN] : [nx, fn.f(nx)]
          }}
          onChange={x => setA(x)}
        />
      </Plot>
      <Legenda
        itens={[
          ['var(--azul)', <>gráfico de <Tex>{`f(x) = ${fn.tex}`}</Tex>; faixas: domínio (eixo Ox) e contradomínio (eixo Oy)</>],
          ['var(--roxo)', <>imagem pela reflexão em <Tex>{'y = x'}</Tex></>],
          ['var(--muted)', <>reta <Tex>{'y = x'}</Tex></>],
        ]}
      />
    </>
  )

  const lateral = (
    <>
      <Cartao titulo="Escolhe a função">
        <EscolhaFuncao id={id} onId={setId} minha={minha} onMinha={setMinha} />
      </Cartao>
      <Cartao titulo="Reflexão em y = x">
        <Slider rotulo={'\\text{reflexão}'} valor={Math.round(t * 100) / 100} min={0} max={1} passo={0.01} formato={v => `${Math.round(v * 100)} %`} onChange={v => { pararAnim.current(); setT(v) }} />
        <div className="linha-btns">
          <button className="btn primario" onClick={() => anima(1)} disabled={t === 1}>
            Refletir
          </button>
          <button className="btn" onClick={() => anima(0)} disabled={t === 0}>
            Voltar ao início
          </button>
        </div>
        {okP && (
          <div className="inv-eq" style={{ marginTop: 12 }}>
            {relTex(a, b) === '=' ? (
              <>
                <Tex>{`f(${fmtTex(a)}) = ${fmtTex(b)}`}</Tex>
                {fn.invertivel && (
                  <>
                    {' '}
                    <Tex>{'\\Leftrightarrow'}</Tex> <Tex>{`f^{-1}(${fmtTex(b)}) = ${fmtTex(a)}`}</Tex>
                  </>
                )}
              </>
            ) : (
              <>
                <Tex>{`f(${fmtTex(a)}) \\approx ${fmtTex(b)}`}</Tex>
                {fn.invertivel && (
                  <>
                    {'; '}
                    <Tex>{`f^{-1}(${fmtTex(b)}) \\approx ${fmtTex(a)}`}</Tex>
                  </>
                )}
              </>
            )}
          </div>
        )}
        <p className="secundario" style={{ fontSize: '0.9rem' }}>
          P e P′ são simétricos em relação a <Tex>{'y = x'}</Tex>: o segmento [PP′] é perpendicular à reta e o ponto médio está sobre ela.
        </p>
        <Propriedades
          linhas={[
            [<Tex>{'D_f'}</Tex>, <Tex>{conjuntoTex(fn.dominio)}</Tex>],
            [<Tex>{"D'_f"}</Tex>, <Tex>{conjuntoTex(fn.contradominio)}</Tex>],
            [<Tex>{'f^{-1}(x)'}</Tex>, fn.inversa ? <Tex>{fn.inversa.tex}</Tex> : <span className="inv-muted">não existe</span>],
            [<Tex>{'D_{f^{-1}}'}</Tex>, fn.invertivel ? <Tex>{`${conjuntoTex(fn.contradominio)} = D'_f`}</Tex> : <span className="inv-muted">—</span>],
            [<Tex>{"D'_{f^{-1}}"}</Tex>, fn.invertivel ? <Tex>{`${conjuntoTex(fn.dominio)} = D_f`}</Tex> : <span className="inv-muted">—</span>],
          ]}
        />
        {completo &&
          (fn.invertivel ? (
            <Estado ok>
              A curva roxa é o gráfico de <Tex>{`f^{-1}(x) = ${fn.inversa!.tex}`}</Tex>.
            </Estado>
          ) : (
            <Estado ok={false}>
              A curva refletida <strong>não é gráfico de uma função</strong>: a reta vertical x = {fmt(xTeste)} corta-a em dois pontos. É o reflexo de f não ser
              invertível.
            </Estado>
          ))}
      </Cartao>
    </>
  )

  return (
    <>
      <Duas grafico={grafico} lateral={lateral} />
      <div className="inv-baixo">
        <Explora
          perguntas={[
            {
              pergunta: <p>Arrasta P sobre o gráfico de f. Se P = (a, b), onde fica P′ no gráfico refletido?</p>,
              opcoes: ['(−a, −b)', '(b, a)', '(a, −b)'],
              correta: 1,
              conclusao: (
                <p>
                  P′ = (b, a): a reflexão em <Tex>{'y = x'}</Tex> troca as coordenadas. Por isso <Tex>{'f(a) = b \\Leftrightarrow f^{-1}(b) = a'}</Tex>.
                </p>
              ),
            },
            {
              pergunta: (
                <p>
                  Escolhe <Tex>{'f(x) = 2^x'}</Tex> e reflete. Qual é o domínio de <Tex>{'f^{-1}'}</Tex>? Repara para onde vai a faixa do eixo Oy.
                </p>
              ),
              opcoes: [<Tex key="a">{'\\mathbb{R}'}</Tex>, <Tex key="b">{'\\mathbb{R}^+'}</Tex>, <Tex key="c">{'\\mathbb{R}_0^+'}</Tex>],
              correta: 1,
              conclusao: (
                <p>
                  <Tex>{"D_{f^{-1}} = D'_f = \\mathbb{R}^+"}</Tex> e <Tex>{"D'_{f^{-1}} = D_f = \\mathbb{R}"}</Tex>. Domínio e contradomínio trocam de papel: o que
                  estava no eixo Oy passa para o eixo Ox.
                </p>
              ),
            },
            {
              pergunta: (
                <p>
                  Reflete <Tex>{'f(x) = x^2'}</Tex>. A curva obtida é o gráfico de uma função?
                </p>
              ),
              opcoes: ['Sim', 'Não'],
              correta: 1,
              conclusao: (
                <p>
                  Não: há retas verticais que a cortam em dois pontos. A reta horizontal que "falha" no gráfico de f passa a reta vertical que falha na curva
                  refletida. Só funções invertíveis têm reflexo que é gráfico de uma função.
                </p>
              ),
            },
            {
              pergunta: (
                <p>
                  Reflete <Tex>{'f(x) = \\tfrac{1}{x}'}</Tex>. O que observas?
                </p>
              ),
              conclusao: (
                <p>
                  O gráfico fica igual: é simétrico em relação a <Tex>{'y = x'}</Tex>, logo <Tex>{'f^{-1} = f'}</Tex>. Confirma: se <Tex>{'y = \\tfrac{1}{x}'}</Tex>,
                  então <Tex>{'x = \\tfrac{1}{y}'}</Tex>.
                </p>
              ),
            },
          ]}
        />
        <DesafioInversa />
      </div>
    </>
  )
}

// ---------- desafio: ponto no gráfico de f⁻¹ ----------

const ALVOS: { tex: string; f: Fn; ys: number[] }[] = [
  { tex: '2^x', f: x => Math.pow(2, x), ys: [-1, 0, 1, 2, 3] },
  { tex: '2x + 1', f: x => 2 * x + 1, ys: [-2, -1, 1, 2] },
  { tex: '\\sqrt{x}', f: x => (x >= 0 ? Math.sqrt(x) : NaN), ys: [4] },
  { tex: '\\dfrac{1}{x}', f: x => (x === 0 ? NaN : 1 / x), ys: [2, 0.5] },
]
const VISTA_D = { xMin: -4, xMax: 9, yMin: -3, yMax: 5 }
const grelha = (v: number) => Math.round(v * 2) / 2

function DesafioInversa() {
  const [alvo, setAlvo] = useState({ i: 0, y0: 3 })
  const [q, setQ] = useState<[number, number]>([-3, 4])
  const g = ALVOS[alvo.i]
  const xCerto = g.f(alvo.y0)
  return (
    <Desafio
      titulo="Desafio: um ponto de f⁻¹"
      onNovo={() => {
        let i = alvo.i
        let y0 = alvo.y0
        while (i === alvo.i && y0 === alvo.y0) {
          i = Math.floor(Math.random() * ALVOS.length)
          y0 = ALVOS[i].ys[Math.floor(Math.random() * ALVOS[i].ys.length)]
        }
        setAlvo({ i, y0 })
        setQ([-3, 4])
      }}
      verificar={() => {
        const [qx, qy] = q
        if (Math.abs(qx - xCerto) < 0.01 && Math.abs(qy - alvo.y0) < 0.01)
          return { ok: true, dica: `Q = ${parTexto(fmt(xCerto), fmt(alvo.y0))}, porque f(${fmt(alvo.y0)}) = ${fmt(xCerto)}, logo f⁻¹(${fmt(xCerto)}) = ${fmt(alvo.y0)}.` }
        if (Math.abs(qx - alvo.y0) < 0.01 && Math.abs(qy - xCerto) < 0.01) return { ok: false, dica: 'Esse ponto está no gráfico de f, não no de f⁻¹. Troca as coordenadas.' }
        if (Math.abs(qy - alvo.y0) < 0.01) return { ok: false, dica: 'A ordenada está certa. Para a abcissa: que objeto de f⁻¹ tem imagem igual a essa ordenada?' }
        return { ok: false, dica: 'Lembra-te: (a, b) está no gráfico de f⁻¹ exatamente quando (b, a) está no gráfico de f.' }
      }}
    >
      <p>
        Sem desenhar a inversa de <Tex>{`f(x) = ${g.tex}`}</Tex>, arrasta Q para o ponto do gráfico de <Tex>{'f^{-1}'}</Tex> com ordenada{' '}
        <Tex>{fmtTex(alvo.y0)}</Tex>.
      </p>
      <Plot view={VISTA_D} altura={320} mesmaEscala navegavel={false} ariaLabel="Gráfico de f para o desafio">
        <Bissetriz />
        <Curva f={g.f} />
        <PontoArrastavel x={q[0]} y={q[1]} rotulo="Q" restringir={(x, y) => [grelha(x), grelha(y)]} onChange={(x, y) => setQ([x, y])} ariaLabel="Ponto Q" />
      </Plot>
      <p className="inv-muted" style={{ margin: '6px 0 0' }}>
        Q = {parTexto(fmt(q[0]), fmt(q[1]))}
      </p>
    </Desafio>
  )
}
