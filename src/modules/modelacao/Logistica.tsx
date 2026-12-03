import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Plot } from '../../plot/Plot'
import { Assintota, Curva, Ponto, Rotulo } from '../../plot/primitives'
import { Cartao, Duas, Legenda, Propriedades } from '../../ui/Cartao'
import { Slider } from '../../ui/Slider'
import { Tex } from '../../ui/Tex'
import { Explora } from '../../ui/Explora'
import { Desafio } from '../../ui/Desafio'
import { fmt, fmtTex } from '../../math/format'
import { logistica } from '../../math/models'
import { CartaoEquacao, Campo, Intersecao, RetaK, num, numTex } from './Comum'
import { constanteA, desafioPop, inflexaoLogistica, lerNumero, tempoExponencial, tempoLogistica } from './modelos'

const T_MAX = 30
const Y_MAX = 2200

export default function Logistica() {
  const [K, setK] = useState(1000)
  const [P0, setP0] = useState(50)
  const [r, setR] = useState(0.5)
  const [comparar, setComparar] = useState(true)
  const [alvo, setAlvo] = useState(800)
  const [seed, setSeed] = useState(() => 1 + Math.floor(Math.random() * 1e6))
  const [resposta, setResposta] = useState('')
  const d = useMemo(() => desafioPop(seed), [seed])

  const A = constanteA(K, P0)
  const P = useMemo(() => logistica(K, constanteA(K, P0), r), [K, P0, r])
  const E = useMemo(() => (t: number) => P0 * Math.exp(r * t), [P0, r])
  const t = tempoLogistica(K, P0, r, alvo)
  const tE = comparar ? tempoExponencial(P0, r, alvo) : null
  const inf = inflexaoLogistica(K, P0, r)
  const view = { xMin: -1.5, xMax: T_MAX + 1.5, yMin: -0.06 * Y_MAX, yMax: Y_MAX }

  const semSolucao =
    alvo >= K ? (
      <>Não tem solução: a população aproxima-se de <Tex>{`K = ${numTex(K, 0)}`}</Tex> (assíntota) sem nunca o atingir.</>
    ) : (
      <>Não tem solução com <Tex>{'t \\ge 0'}</Tex>: em <Tex>{'t = 0'}</Tex> a população já é {num(P0, 0)}.</>
    )

  const grafico = (
    <>
      <Plot view={view} altura={470} rotulosEixos={{ x: 't (anos)', y: 'P' }} ariaLabel="População em função do tempo">
        <Assintota h={K} rotulo={`K = ${numTex(K, 0)}`} />
        {comparar && <Curva f={E} dominio={[0, 100]} cor="var(--roxo)" tracejado espessura={2.5} />}
        <Curva f={P} dominio={[0, 200]} />
        <Ponto x={0} y={P0} r={5} />
        {inf && (
          <>
            <Ponto x={inf.t} y={inf.P} cor="var(--verde)" r={6} />
            <Rotulo x={inf.t} y={inf.P} tex={'P = \\tfrac{K}{2}'} cor="var(--verde)" ancora="fim" dx={-12} dy={-14} />
          </>
        )}
        <RetaK k={alvo} onK={setAlvo} passo={10} min={0} max={Y_MAX} nome="P" />
        {tE !== null && <Intersecao t={tE} k={alvo} casasT={1} casasY={0} cor="var(--roxo)" />}
        <Intersecao t={t} k={alvo} casasT={1} casasY={0} />
      </Plot>
      <Legenda
        itens={[
          ['var(--azul)', <>logístico <Tex>{`P(t) = \\dfrac{${numTex(K, 0)}}{1 + ${fmtTex(A, 2)}\\,e^{-${fmtTex(r, 2)}t}}`}</Tex></>],
          ...(comparar ? [['var(--roxo)', <>exponencial <Tex>{`${numTex(P0, 0)}\\,e^{${fmtTex(r, 2)}t}`}</Tex></>] as [string, ReactNode]] : []),
          ['var(--vermelho)', 'capacidade de carga K'],
          ['var(--verde)', 'crescimento mais rápido'],
          ['var(--laranja)', <Tex>{`P = ${numTex(alvo, 0)}`}</Tex>],
        ]}
      />
    </>
  )

  const lateral = (
    <>
      <Cartao titulo="População com limite">
        <p style={{ marginTop: 0 }}>
          Numa reserva há alimento e espaço para, no máximo, <Tex>{'K'}</Tex> animais: a <strong>capacidade de carga</strong>. Com <Tex>{'P_0'}</Tex> animais no
          início, o modelo logístico é
        </p>
        <Tex bloco>{'P(t) = \\dfrac{K}{1 + A\\,e^{-rt}},\\qquad A = \\dfrac{K}{P_0} - 1'}</Tex>
        <Slider rotulo="K" valor={K} min={500} max={2000} passo={50} onChange={setK} />
        <Slider rotulo="P_0" valor={P0} min={10} max={400} passo={10} onChange={setP0} />
        <Slider rotulo="r" valor={r} min={0.1} max={1.5} passo={0.05} onChange={setR} formato={v => fmt(v, 2)} />
        <Propriedades
          linhas={[
            ['A', fmt(A, 3)],
            ['Assíntota', <Tex>{`P = ${numTex(K, 0)}`}</Tex>],
            [
              'Crescimento mais rápido',
              inf ? <>em <Tex>{`t = \\tfrac{\\ln A}{r}\\approx ${fmtTex(inf.t, 2)}`}</Tex>, com <Tex>{`P = ${numTex(K / 2, 0)}`}</Tex></> : <>já passou: <Tex>{'P_0 > \\tfrac{K}{2}'}</Tex></>,
            ],
          ]}
        />
        <label className="md-check">
          <input type="checkbox" checked={comparar} onChange={e => setComparar(e.target.checked)} />
          Comparar com o modelo exponencial <Tex>{'P_0\\,e^{rt}'}</Tex>
        </label>
      </Cartao>
      <CartaoEquacao
        equacao={`\\dfrac{${numTex(K, 0)}}{1 + ${fmtTex(A, 2)}\\,e^{-${fmtTex(r, 2)}t}} = ${numTex(alvo, 0)}`}
        k={alvo}
        onK={v => setAlvo(Math.round(v))}
        casasK={0}
        min={0}
        max={1e5}
        unidadeK="animais"
        solucao={
          t !== null ? (
            <>
              Modelo logístico: <strong>t ≈ {fmt(t, 1)} anos</strong>.
              {tE !== null && (
                <div className="md-nota">
                  O modelo exponencial chegaria a {num(alvo, 0)} em t ≈ {fmt(tE, 1)} anos.
                </div>
              )}
            </>
          ) : null
        }
        semSolucao={
          <>
            {semSolucao}
            {tE !== null && <div className="md-nota">O modelo exponencial (sem limite) chegaria a {num(alvo, 0)} em t ≈ {fmt(tE, 1)} anos.</div>}
          </>
        }
        foraJanela={t !== null && t > T_MAX}
      />
      <Explora
        perguntas={[
          {
            pergunta: <p>Ativa a comparação. Nos primeiros anos, como se comparam o modelo logístico e o exponencial?</p>,
            opcoes: ['Quase coincidem.', 'O logístico cresce muito mais depressa.', 'O logístico começa a decrescer.'],
            correta: 0,
            conclusao: (
              <p>
                Enquanto <Tex>{'P'}</Tex> é pequeno face a <Tex>{'K'}</Tex>, há recursos para todos e o crescimento é praticamente exponencial. Depois, a falta de
                recursos trava o crescimento e as curvas separam-se.
              </p>
            ),
          },
          {
            pergunta: <p>Arrasta a reta para cima de <Tex>{'K'}</Tex>. Para que valor tende a população quando <Tex>{'t \\to +\\infty'}</Tex>?</p>,
            opcoes: [<Tex>{'+\\infty'}</Tex>, <Tex>{'K'}</Tex>, <Tex>{'\\tfrac{K}{2}'}</Tex>, <Tex>{'P_0'}</Tex>],
            correta: 1,
            conclusao: (
              <p>
                Como <Tex>{'e^{-rt}\\to 0'}</Tex>, <Tex>{'\\lim_{t\\to+\\infty}P(t) = K'}</Tex>: a reta <Tex>{'P = K'}</Tex> é assíntota horizontal. Uma equação{' '}
                <Tex>{'P(t) = k'}</Tex> com <Tex>{'k \\ge K'}</Tex> não tem solução.
              </p>
            ),
          },
          {
            pergunta: <p>Muda <Tex>{'K'}</Tex>, <Tex>{'P_0'}</Tex> e <Tex>{'r'}</Tex> e observa o ponto verde. Em que valor de <Tex>{'P'}</Tex> é que a população cresce mais depressa?</p>,
            opcoes: [<Tex>{'P = P_0'}</Tex>, <Tex>{'P = \\tfrac{K}{2}'}</Tex>, <Tex>{'P = K'}</Tex>],
            correta: 1,
            conclusao: (
              <p>
                A curva é mais inclinada quando a população vai a meio da capacidade de carga, <Tex>{'P = \\tfrac{K}{2}'}</Tex>. Antes, há poucos animais a
                reproduzir-se; depois, faltam recursos.
              </p>
            ),
          },
        ]}
      />
      <Desafio
        titulo="Desafio: quando chega lá?"
        onNovo={() => {
          setSeed(s => s + 1)
          setResposta('')
        }}
        verificar={() => {
          const v = lerNumero(resposta)
          if (!Number.isFinite(v)) return { ok: false, dica: 'Escreve um número de anos (podes usar vírgula).' }
          if (Math.abs(v - d.resposta) <= 0.15) return { ok: true, dica: `A solução de P(t) = ${num(d.P, 0)} é t ≈ ${fmt(d.resposta, 2)} anos.` }
          return { ok: false, dica: `Põe K = ${num(d.K, 0)}, P₀ = ${d.P0} e r = ${fmt(d.r, 2)} nos controlos, coloca a reta em P = ${num(d.P, 0)} e lê a abcissa da interseção azul.` }
        }}
      >
        <p style={{ marginTop: 0 }}>
          Numa reserva com capacidade de carga <strong>{num(d.K, 0)}</strong> foram libertados <strong>{d.P0}</strong> veados. A população segue o modelo
          logístico com <Tex>{`r = ${fmtTex(d.r, 2)}`}</Tex>. Ao fim de quantos anos há <strong>{num(d.P, 0)}</strong> veados? (Uma casa decimal.)
        </p>
        <Campo rotulo="Resposta:" valor={resposta} onChange={setResposta} unidade="anos" />
      </Desafio>
    </>
  )

  return <Duas grafico={grafico} lateral={lateral} />
}
