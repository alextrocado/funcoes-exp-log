import { useMemo, useState } from 'react'
import { Plot } from '../../plot/Plot'
import { Assintota, Curva, Ponto } from '../../plot/primitives'
import { Cartao, Duas, Legenda, Propriedades } from '../../ui/Cartao'
import { Slider } from '../../ui/Slider'
import { Tex } from '../../ui/Tex'
import { Explora } from '../../ui/Explora'
import { Desafio } from '../../ui/Desafio'
import { fmt, fmtTex } from '../../math/format'
import { newton } from '../../math/models'
import { CartaoEquacao, Campo, Intersecao, RetaK } from './Comum'
import { desafioCafe, lerNumero, tempoCafe } from './modelos'

const T_MAX = 90

export default function Cafe() {
  const [Ta, setTa] = useState(20)
  const [T0, setT0] = useState(90)
  const [k, setK] = useState(0.05)
  const [alvo, setAlvo] = useState(60)
  const [seed, setSeed] = useState(() => 1 + Math.floor(Math.random() * 1e6))
  const [resposta, setResposta] = useState('')
  const d = useMemo(() => desafioCafe(seed), [seed])

  const T = useMemo(() => newton(Ta, T0, k), [Ta, T0, k])
  const t = tempoCafe(Ta, T0, k, alvo)
  const view = { xMin: -4, xMax: T_MAX + 4, yMin: -6, yMax: 105 }
  const fator10 = Math.exp(-10 * k)

  const semSolucao =
    alvo > T0 ? (
      <>Não tem solução com <Tex>{'t \\ge 0'}</Tex>: o café começa a {fmt(T0)} °C e só arrefece.</>
    ) : alvo === Ta ? (
      <>Não tem solução: a temperatura aproxima-se de {fmt(Ta)} °C (assíntota) mas nunca a atinge.</>
    ) : (
      <>Não tem solução: o café nunca fica abaixo da temperatura ambiente ({fmt(Ta)} °C).</>
    )

  const grafico = (
    <>
      <Plot view={view} altura={470} rotulosEixos={{ x: 't (min)', y: 'T (°C)' }} ariaLabel="Temperatura do café em função do tempo">
        <Assintota h={Ta} rotulo={`T = ${fmtTex(Ta)}`} />
        <Curva f={T} dominio={[0, 200]} />
        <Ponto x={0} y={T0} r={5} rotulo={`T_0 = ${fmtTex(T0)}`} rdx={10} rdy={-14} />
        <RetaK k={alvo} onK={setAlvo} passo={1} min={0} max={100} nome="T" />
        <Intersecao t={t} k={alvo} casasT={1} casasY={0} rotuloT={t !== null ? `t\\approx ${fmtTex(t, 1)}` : undefined} />
      </Plot>
      <Legenda
        itens={[
          ['var(--azul)', <Tex>{`T(t) = ${fmtTex(Ta)} + ${fmtTex(T0 - Ta)}\\,e^{-${fmtTex(k, 3)}\\,t}`}</Tex>],
          ['var(--vermelho)', 'assíntota: temperatura ambiente'],
          ['var(--laranja)', <Tex>{`T = ${fmtTex(alvo)}`}</Tex>],
          ['var(--rosa)', 'solução lida no gráfico'],
        ]}
      />
    </>
  )

  const lateral = (
    <>
      <Cartao titulo="Café a arrefecer">
        <p style={{ marginTop: 0 }}>
          Lei do arrefecimento de Newton: a temperatura do café, <Tex>{'t'}</Tex> minutos depois de ser servido, é
        </p>
        <Tex bloco>{'T(t) = T_a + (T_0 - T_a)\\,e^{-kt}'}</Tex>
        <Slider rotulo="T_0 \text{ (inicial)}" valor={T0} min={40} max={100} passo={1} unidade="°C" onChange={setT0} />
        <Slider rotulo="T_a \text{ (ambiente)}" valor={Ta} min={0} max={30} passo={1} unidade="°C" onChange={setTa} />
        <Slider rotulo="k" valor={k} min={0.01} max={0.2} passo={0.005} unidade="min⁻¹" onChange={setK} formato={v => fmt(v, 3)} />
        <Propriedades
          linhas={[
            ['Temperatura inicial', `T(0) = ${fmt(T0)} °C`],
            ['Assíntota', <Tex>{`T = ${fmtTex(Ta)}`}</Tex>],
            ['A cada 10 min', <>a diferença <Tex>{'T - T_a'}</Tex> é multiplicada por <Tex>{`e^{-10k}\\approx ${fmtTex(fator10, 2)}`}</Tex></>],
          ]}
        />
      </Cartao>
      <CartaoEquacao
        equacao={`${fmtTex(Ta)} + ${fmtTex(T0 - Ta)}\\,e^{-${fmtTex(k, 3)}\\,t} = ${fmtTex(alvo)}`}
        k={alvo}
        onK={v => setAlvo(Math.round(v))}
        casasK={0}
        min={0}
        max={100}
        unidadeK="°C"
        solucao={t !== null ? <>O café está a {fmt(alvo)} °C ao fim de <strong>t ≈ {fmt(t, 1)} min</strong>.</> : null}
        semSolucao={semSolucao}
        foraJanela={t !== null && t > T_MAX}
      />
      <Explora
        perguntas={[
          {
            pergunta: <p>Arrasta a reta para 20 °C e depois para 15 °C (com a temperatura ambiente a 20 °C). O café chega a essas temperaturas?</p>,
            opcoes: ['Sim, ao fim de muito tempo.', 'Chega a 20 °C mas não a 15 °C.', 'Não: aproxima-se de 20 °C sem a atingir e nunca desce abaixo.'],
            correta: 2,
            conclusao: (
              <p>
                Como <Tex>{'e^{-kt} > 0'}</Tex>, tem-se sempre <Tex>{'T(t) > T_a'}</Tex>. A reta <Tex>{'T = T_a'}</Tex> é uma assíntota horizontal:{' '}
                <Tex>{'\\lim_{t\\to+\\infty}T(t) = T_a'}</Tex>. As equações <Tex>{'T(t) = 20'}</Tex> e <Tex>{'T(t) = 15'}</Tex> não têm solução.
              </p>
            ),
          },
          {
            pergunta: <p>Com a reta em 60 °C, duplica o valor de <Tex>{'k'}</Tex> (por exemplo, de 0,05 para 0,1). O que acontece ao tempo que o café leva a chegar a 60 °C?</p>,
            opcoes: ['Duplica.', 'Passa a metade.', 'Não muda.'],
            correta: 1,
            conclusao: (
              <p>
                Resolvendo, <Tex>{'t = \\frac{1}{k}\\ln\\frac{T_0 - T_a}{T - T_a}'}</Tex>: o tempo é inversamente proporcional a <Tex>{'k'}</Tex>. Um{' '}
                <Tex>{'k'}</Tex> maior (chávena fina, sem tampa) arrefece mais depressa.
              </p>
            ),
          },
          {
            pergunta: <p>Em que fase o café arrefece mais depressa?</p>,
            opcoes: ['No início, quando está mais quente.', 'Sempre ao mesmo ritmo.', 'No fim, perto da temperatura ambiente.'],
            correta: 0,
            conclusao: (
              <p>
                A curva é mais inclinada no início. O ritmo de arrefecimento é proporcional à diferença <Tex>{'T - T_a'}</Tex>: quanto maior a diferença, mais
                depressa arrefece. Por isso, em intervalos de 10 min, a diferença é sempre multiplicada pelo mesmo fator <Tex>{'e^{-10k}'}</Tex>.
              </p>
            ),
          },
        ]}
      />
      <Desafio
        titulo="Desafio: bebe-se quente"
        onNovo={() => {
          setSeed(s => s + 1)
          setResposta('')
        }}
        verificar={() => {
          const v = lerNumero(resposta)
          if (!Number.isFinite(v)) return { ok: false, dica: 'Escreve um número de minutos (podes usar vírgula).' }
          const t1 = tempoCafe(d.Ta, d.T0, d.k, d.alto)!
          const t2 = tempoCafe(d.Ta, d.T0, d.k, d.baixo)!
          if (Math.abs(v - d.resposta) <= 0.3)
            return { ok: true, dica: `Chega a ${d.alto} °C em t ≈ ${fmt(t1, 1)} min e a ${d.baixo} °C em t ≈ ${fmt(t2, 1)} min: ${fmt(t2, 1)} − ${fmt(t1, 1)} = ${fmt(Math.round(t2 * 10) / 10 - Math.round(t1 * 10) / 10, 1)} min.` }
          return { ok: false, dica: `Põe os valores do enunciado nos controlos. Resolve graficamente T(t) = ${d.alto} e T(t) = ${d.baixo} e subtrai os dois tempos.` }
        }}
      >
        <p style={{ marginTop: 0 }}>
          Um café é servido a <strong>{d.T0} °C</strong> numa sala a <strong>{d.Ta} °C</strong>, com <Tex>{`k = ${fmtTex(d.k, 2)}`}</Tex> min⁻¹. A Rita só o
          bebe entre <strong>{d.alto} °C</strong> e <strong>{d.baixo} °C</strong>. Durante quantos minutos o pode beber? (Uma casa decimal.)
        </p>
        <Campo rotulo="Resposta:" valor={resposta} onChange={setResposta} unidade="min" />
      </Desafio>
    </>
  )

  return <Duas grafico={grafico} lateral={lateral} />
}
