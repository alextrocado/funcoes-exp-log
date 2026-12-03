import { useMemo, useState } from 'react'
import { Plot } from '../../plot/Plot'
import { Assintota, Curva, Ponto, Rotulo, Segmento } from '../../plot/primitives'
import { Cartao, Duas, Legenda, Propriedades } from '../../ui/Cartao'
import { Tex } from '../../ui/Tex'
import { Explora } from '../../ui/Explora'
import { Desafio } from '../../ui/Desafio'
import { decaimento } from '../../math/models'
import { CartaoEquacao, Campo, Intersecao, RetaK, num, numTex } from './Comum'
import { desafioC14, lerNumero, tempoDecaimento } from './modelos'

type Isotopo = { id: string; nome: string; tex: string; M: number; unidade: string; uso: string }

const ISOTOPOS: Isotopo[] = [
  { id: 'c14', nome: 'Carbono-14', tex: '^{14}\\text{C}', M: 5730, unidade: 'anos', uso: 'datação de restos orgânicos (ossos, madeira, tecidos)' },
  { id: 'cs137', nome: 'Césio-137', tex: '^{137}\\text{Cs}', M: 30.17, unidade: 'anos', uso: 'contaminação após acidentes nucleares' },
  { id: 'i131', nome: 'Iodo-131', tex: '^{131}\\text{I}', M: 8.02, unidade: 'dias', uso: 'medicina nuclear (tiroide)' },
  { id: 'rn222', nome: 'Rádon-222', tex: '^{222}\\text{Rn}', M: 3.82, unidade: 'dias', uso: 'gás natural do solo granítico' },
]

export default function Radioativo() {
  const [iso, setIso] = useState(ISOTOPOS[0])
  const [alvo, setAlvo] = useState(30)
  const [seed, setSeed] = useState(() => 1 + Math.floor(Math.random() * 1e6))
  const [resposta, setResposta] = useState('')
  const d = useMemo(() => desafioC14(seed), [seed])

  const M = iso.M
  const N = useMemo(() => decaimento(100, M), [M])
  const t = tempoDecaimento(100, M, alvo)
  const tMax = 5 * M
  const view = { xMin: -0.08 * tMax, xMax: tMax * 1.04, yMin: -7, yMax: 112 }
  const casasT = M >= 1000 ? 0 : M >= 20 ? 1 : 2
  const mTex = numTex(M, casasT)

  const meias = [1, 2, 3, 4].map(j => ({ j, t: j * M, N: 100 / 2 ** j }))

  const grafico = (
    <>
      <Plot view={view} altura={470} rotulosEixos={{ x: `t (${iso.unidade})`, y: 'N (%)' }} ariaLabel={`Decaimento do ${iso.nome}`}>
        <Assintota h={0} />
        {meias.map(m => (
          <g key={m.j}>
            <Segmento x1={m.t} y1={0} x2={m.t} y2={m.N} cor="var(--verde)" tracejado espessura={1.5} />
            <Segmento x1={0} y1={m.N} x2={m.t} y2={m.N} cor="var(--verde)" tracejado espessura={1.5} />
            <Ponto x={m.t} y={m.N} cor="var(--verde)" r={5} />
            <Rotulo x={m.t} y={m.N} tex={`${m.j === 1 ? '' : m.j}M`} cor="var(--verde)" dx={6} dy={-14} />
          </g>
        ))}
        <Curva f={N} dominio={[0, 50 * M]} />
        <RetaK k={alvo} onK={setAlvo} passo={1} min={0} max={100} nome="N" />
        <Intersecao t={t} k={alvo} casasT={casasT} casasY={0} />
      </Plot>
      <Legenda
        itens={[
          ['var(--azul)', <Tex>{`N(t) = 100\\times\\left(\\tfrac{1}{2}\\right)^{t/${mTex}}`}</Tex>],
          ['var(--verde)', 'meias-vidas: M, 2M, 3M, 4M'],
          ['var(--laranja)', <Tex>{`N = ${alvo}`}</Tex>],
          ['var(--rosa)', 'solução lida no gráfico'],
        ]}
      />
    </>
  )

  const lateral = (
    <>
      <Cartao titulo="Decaimento radioativo">
        <p style={{ marginTop: 0 }}>
          Num material radioativo, metade dos núcleos desintegra-se ao fim de um tempo fixo <Tex>{'M'}</Tex>, a <strong>meia-vida</strong>. Com{' '}
          <Tex>{'N'}</Tex> em percentagem da quantidade inicial:
        </p>
        <Tex bloco>{'N(t) = 100\\times\\left(\\tfrac{1}{2}\\right)^{t/M}'}</Tex>
        <div className="md-escolha" role="group" aria-label="Isótopo">
          {ISOTOPOS.map(i => (
            <button key={i.id} aria-pressed={i.id === iso.id} onClick={() => setIso(i)}>
              {i.nome}
            </button>
          ))}
        </div>
        <Propriedades
          linhas={[
            ['Isótopo', <Tex>{iso.tex}</Tex>],
            ['Meia-vida', `M = ${num(M, casasT)} ${iso.unidade}`],
            ['Usado em', iso.uso],
            ['Ao fim de 3M', '100 × (1/2)³ = 12,5 %'],
          ]}
        />
      </Cartao>
      <CartaoEquacao
        equacao={`100\\times\\left(\\tfrac{1}{2}\\right)^{t/${mTex}} = ${alvo}`}
        k={alvo}
        onK={v => setAlvo(Math.round(v))}
        casasK={0}
        min={0}
        max={100}
        unidadeK="%"
        solucao={t !== null ? <>Restam {alvo} % ao fim de <strong>t ≈ {num(t, casasT)} {iso.unidade}</strong>.</> : null}
        semSolucao={alvo <= 0 ? <>Não tem solução: <Tex>{'N(t) > 0'}</Tex> para todo o <Tex>{'t'}</Tex> (o eixo é assíntota).</> : <>Não tem solução.</>}
        foraJanela={t !== null && t > view.xMax}
      />
      <Explora
        perguntas={[
          {
            pergunta: <p>Arrasta a reta para 50 % e depois para 25 %. Quanto tempo demora a passar de 100 % para 50 %? E de 50 % para 25 %?</p>,
            opcoes: ['O segundo é o dobro do primeiro.', 'São iguais: uma meia-vida cada.', 'O segundo é metade do primeiro.'],
            correta: 1,
            conclusao: (
              <p>
                Em cada meia-vida a quantidade passa a metade, seja qual for a quantidade de partida: <Tex>{'N(t+M) = \\tfrac{1}{2}N(t)'}</Tex>.
              </p>
            ),
          },
          {
            pergunta: <p>Que percentagem resta ao fim de 3 meias-vidas?</p>,
            opcoes: ['25 %', '12,5 %', '33,3 %', '0 %'],
            correta: 1,
            conclusao: (
              <p>
                <Tex>{'100\\times\\left(\\tfrac12\\right)^3 = 12{,}5'}</Tex>. Ao fim de <Tex>{'n'}</Tex> meias-vidas resta{' '}
                <Tex>{'100\\times\\left(\\tfrac12\\right)^n'}</Tex> %, que nunca chega a 0.
              </p>
            ),
          },
          {
            pergunta: <p>Muda de isótopo. O que muda no gráfico?</p>,
            opcoes: ['A forma da curva muda completamente.', 'Só muda a escala do eixo do tempo: medido em meias-vidas, o gráfico é sempre o mesmo.', 'A curva passa a ser crescente.'],
            correta: 1,
            conclusao: (
              <p>
                A janela mostra sempre 5 meias-vidas e a curva fica igual: o que muda é o valor de <Tex>{'M'}</Tex>, de dias a milhares de anos. Todos os
                decaimentos radioativos seguem o mesmo modelo exponencial de base <Tex>{'\\tfrac{1}{2}'}</Tex>.
              </p>
            ),
          },
        ]}
      />
      <Desafio
        titulo="Desafio: datação por carbono-14"
        onNovo={() => {
          setSeed(s => s + 1)
          setResposta('')
        }}
        verificar={() => {
          const v = lerNumero(resposta)
          if (!Number.isFinite(v)) return { ok: false, dica: 'Escreve a idade em anos.' }
          const tol = Math.max(60, 0.015 * d.resposta)
          if (Math.abs(v - d.resposta) <= tol) return { ok: true, dica: `A solução de N(t) = ${d.pct} é t ≈ ${num(d.resposta, 0)} anos.` }
          return {
            ok: false,
            dica: iso.id !== 'c14' ? 'Escolhe o carbono-14 e resolve graficamente N(t) = ' + d.pct + '.' : `Põe a reta em N = ${d.pct} e lê a abcissa do ponto de interseção.`,
          }
        }}
      >
        <p style={{ marginTop: 0 }}>
          Um pedaço de madeira de um sítio arqueológico tem <strong>{d.pct} %</strong> do carbono-14 que tinha quando a árvore morreu. Estima a idade da madeira,
          em anos.
        </p>
        <Campo rotulo="Resposta:" valor={resposta} onChange={setResposta} unidade="anos" />
        <p className="md-nota">Aceita-se um erro de cerca de 1,5 % (leitura gráfica).</p>
      </Desafio>
    </>
  )

  return <Duas grafico={grafico} lateral={lateral} />
}
