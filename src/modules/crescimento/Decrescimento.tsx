import { useMemo, useState } from 'react'
import { Plot } from '../../plot/Plot'
import { Assintota, Curva, Ponto, PontoArrastavel, Rotulo, Segmento } from '../../plot/primitives'
import { Cartao, Duas, Legenda, Propriedades } from '../../ui/Cartao'
import { Slider } from '../../ui/Slider'
import { Tex } from '../../ui/Tex'
import { Explora } from '../../ui/Explora'
import { Desafio } from '../../ui/Desafio'
import { fmt, fmtTex } from '../../math/format'
import { Degraus } from './Degraus'
import { rng } from '../../math/equations'
import { lerNumero, tempoMetade } from './modelo'
import { Campo } from './Campo'

export default function Decrescimento() {
  const [Q0, setQ0] = useState(500)
  const [p, setP] = useState(20)
  const [t, setT] = useState(4)
  const [linear, setLinear] = useState(false)
  const [seed, setSeed] = useState(() => 1 + Math.floor(Math.random() * 1e6))
  const [resposta, setResposta] = useState('')
  const desafio = useMemo(() => {
    const r = rng(seed)
    const D0 = [200, 400, 800][Math.floor(r() * 3)]
    const m = 2 + Math.floor(r() * 3) // 2, 3 ou 4 metades
    const tm = [1.5, 2, 2.5, 3][Math.floor(r() * 4)]
    return { D0, m, tm, Df: D0 / 2 ** m, tf: m * tm }
  }, [seed])

  const fator = 1 - p / 100
  const Q = useMemo(() => (x: number) => Q0 * Math.pow(1 - p / 100, x), [Q0, p])
  const Lin = useMemo(() => (x: number) => Q0 - (Q0 * p * x) / 100, [Q0, p])
  const tH = tempoMetade(p / 100)
  const zeroLinear = 100 / p

  // escada das metades: Q0, Q0/2, Q0/4, … enquanto couber em [0, 24]
  const xs: number[] = []
  const ys: number[] = []
  for (let j = 0; j <= 6 && j * tH <= 24; j++) {
    xs.push(j * tH)
    ys.push(Q0 / 2 ** j)
  }

  const view = { xMin: -1, xMax: 25, yMin: linear ? -0.32 * Q0 : -0.08 * Q0, yMax: 1.14 * Q0 }
  const restringe = (x: number): [number, number] => {
    const tx = Math.min(24, Math.max(0, Math.round(x * 10) / 10))
    return [tx, Q(tx)]
  }

  const grafico = (
    <>
      <Plot view={view} altura={460} rotulosEixos={{ x: 't (h)', y: 'Q (mg)' }} ariaLabel="Gráfico da quantidade de medicamento em função do tempo">
        <Assintota h={0} rotulo="y = 0" />
        {linear && (
          <>
            <Curva f={Lin} dominio={[0, 24]} cor="var(--roxo)" tracejado espessura={2.5} />
            <Ponto x={zeroLinear} y={0} cor="var(--roxo)" r={5} />
            <Rotulo x={zeroLinear} y={0} tex={`t = ${fmtTex(zeroLinear, 1)}`} cor="var(--roxo)" dx={8} dy={18} />
          </>
        )}
        <Curva f={Q} dominio={[0, 24]} />
        <Degraus xs={xs} ys={ys} cor="var(--verde)" rotulo={() => '\\div 2'} />
        {xs.length > 1 && <Rotulo x={(xs[0] + xs[1]) / 2} y={ys[0]} tex={`${fmtTex(tH, 2)}\\text{ h}`} cor="var(--verde)" ancora="meio" dx={0} dy={-16} />}
        {xs.length > 2 && <Rotulo x={(xs[1] + xs[2]) / 2} y={ys[1]} tex={`${fmtTex(tH, 2)}\\text{ h}`} cor="var(--verde)" ancora="meio" dx={0} dy={-16} />}
        <Segmento x1={t} y1={0} x2={t} y2={Q(t)} cor="var(--laranja)" tracejado />
        <PontoArrastavel x={t} y={Q(t)} restringir={restringe} onChange={x => setT(x)} ariaLabel="Instante t" />
        <Rotulo x={t} y={Q(t)} tex={`Q(${fmtTex(t, 1)})\\approx ${fmtTex(Q(t), 1)}`} cor="var(--laranja)" dx={16} dy={-24} />
      </Plot>
      <Legenda
        itens={[
          ['var(--azul)', <Tex>{`Q(t) = ${fmtTex(Q0)}\\times ${fmtTex(fator, 3)}^{\\,t}`}</Tex>],
          ['var(--verde)', 'passa a metade (÷ 2)'],
          ['var(--vermelho)', 'assíntota y = 0'],
          ...(linear ? [['var(--roxo)', `eliminação constante: ${fmt((Q0 * p) / 100, 1)} mg por hora`] as [string, string]] : []),
        ]}
      />
    </>
  )

  const lateral = (
    <>
      <Cartao titulo="Medicamento no sangue">
        <p style={{ marginTop: 0 }}>
          Toma-se uma dose de <Tex>{'Q_0'}</Tex> mg. Em cada hora, o organismo elimina <Tex>{'p\\,\\%'}</Tex> do medicamento que ainda existe no sangue.
        </p>
        <Slider rotulo="Q_0" valor={Q0} min={100} max={1000} passo={50} unidade="mg" onChange={setQ0} />
        <Slider rotulo="p" valor={p} min={5} max={50} passo={0.5} unidade="%" onChange={setP} formato={v => fmt(v, 1)} />
        <div className="destaque">
          <Tex bloco>{`Q(t) = Q_0\\times\\left(1-\\tfrac{p}{100}\\right)^{t} = ${fmtTex(Q0)}\\times ${fmtTex(fator, 3)}^{\\,t}`}</Tex>
        </div>
        <Propriedades
          linhas={[
            ['De hora a hora', <>multiplica-se por <Tex>{fmtTex(fator, 3)}</Tex> (base entre 0 e 1)</>],
            ['Passa a metade em', <strong>{fmt(tH, 2)} h</strong>],
            [<>Quantidade em <Tex>{`t = ${fmtTex(t, 1)}`}</Tex></>, <>{fmt(Q(t), 1)} mg</>],
            ['Chega a 0?', 'Nunca: Q(t) > 0 para todo o t'],
          ]}
        />
        <label className="cr-check">
          <input type="checkbox" checked={linear} onChange={e => setLinear(e.target.checked)} />
          Comparar com eliminação constante ({fmt((Q0 * p) / 100, 1)} mg por hora)
        </label>
      </Cartao>
      <Explora
        perguntas={[
          {
            pergunta: <p>Observa os degraus verdes. Quanto tempo leva a quantidade a passar de <Tex>{'Q_0'}</Tex> para metade? E de metade para um quarto?</p>,
            opcoes: ['O segundo tempo é o dobro do primeiro.', 'Os dois tempos são iguais.', 'O segundo tempo é metade do primeiro.'],
            correta: 1,
            conclusao: (
              <p>
                O tempo que leva a passar a metade é sempre o mesmo, seja qual for a quantidade de partida. Muda <Tex>{'Q_0'}</Tex>: esse tempo não muda. Só depende
                de <Tex>{'p'}</Tex>. Esta é uma marca do decrescimento exponencial.
              </p>
            ),
          },
          {
            pergunta: <p>Segundo este modelo, ao fim de muito tempo o medicamento desaparece completamente do sangue?</p>,
            opcoes: ['Sim, ao fim de 24 h.', 'Sim, quando o gráfico toca no eixo.', 'Não: Q(t) aproxima-se de 0 mas é sempre positivo.'],
            correta: 2,
            conclusao: (
              <p>
                Multiplicar um número positivo por <Tex>{'1-\\tfrac{p}{100}\\in\\,]0,1['}</Tex> dá sempre um número positivo. A reta <Tex>{'y = 0'}</Tex> é uma{' '}
                <strong>assíntota</strong> do gráfico: <Tex>{'\\lim_{t\\to+\\infty} Q(t) = 0'}</Tex>.
              </p>
            ),
          },
          {
            pergunta: <p>Ativa a comparação com a eliminação constante (a mesma quantidade que na 1.ª hora, mas sempre igual). Que diferença vês entre os dois modelos?</p>,
            opcoes: [
              'São iguais.',
              <>A eliminação constante chega a 0 em <Tex>{'100/p'}</Tex> horas e depois dá valores negativos, que não têm sentido.</>,
              'A eliminação constante nunca chega a 0.',
            ],
            correta: 1,
            conclusao: (
              <p>
                No modelo linear tira-se sempre a mesma quantidade e o gráfico corta o eixo. No modelo exponencial tira-se sempre a mesma <em>percentagem</em>: quanto
                menos há, menos se elimina, e o gráfico nunca corta o eixo.
              </p>
            ),
          },
        ]}
      />
      <Desafio
        titulo="Desafio: o tempo da metade"
        onNovo={() => {
          setSeed(s => s + 1)
          setResposta('')
        }}
        verificar={() => {
          const v = lerNumero(resposta)
          if (!Number.isFinite(v) || v <= 0) return { ok: false, dica: 'Escreve um tempo em horas (podes usar vírgula).' }
          if (Math.abs(v - desafio.tm) <= 0.05)
            return { ok: true, dica: `De ${desafio.D0} mg a ${fmt(desafio.Df, 1)} mg passou ${desafio.m} vezes a metade em ${fmt(desafio.tf, 1)} h: ${fmt(desafio.tf, 1)} ÷ ${desafio.m} = ${fmt(desafio.tm, 1)} h.` }
          return { ok: false, dica: `Quantas vezes é preciso dividir ${desafio.D0} por 2 para chegar a ${fmt(desafio.Df, 1)}? Em quanto tempo? Podes confirmar no gráfico com Q₀ = ${desafio.D0} mg.` }
        }}
      >
        <p style={{ marginTop: 0 }}>
          Outro medicamento: toma-se uma dose de <strong>{desafio.D0} mg</strong> e, ao fim de <strong>{fmt(desafio.tf, 1)} h</strong>, restam{' '}
          <strong>{fmt(desafio.Df, 1)} mg</strong>. Supondo decrescimento exponencial, quanto tempo leva a quantidade a passar a metade?
        </p>
        <Campo rotulo="Resposta:" valor={resposta} onChange={setResposta} unidade="horas" />
      </Desafio>
    </>
  )

  return <Duas grafico={grafico} lateral={lateral} />
}
