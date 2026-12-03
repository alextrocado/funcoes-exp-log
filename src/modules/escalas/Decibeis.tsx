import { useState } from 'react'
import { fmt, fmtTex } from '../../math/format'
import { Cartao, Duas } from '../../ui/Cartao'
import { Desafio } from '../../ui/Desafio'
import { Explora } from '../../ui/Explora'
import { Slider } from '../../ui/Slider'
import { Tex } from '../../ui/Tex'
import { Campo } from './Campo'
import { fmtSig, fmtSigTex, IdedB, lerNumero, potencia10, razaoIntensidades, SONS } from './escalas'
import type { Escala } from './escalas'
import { Interruptor, Regua } from './Regua'

const ESCALA: Escala = { lin: [0, 100], log: [-12, 2] }
const MARCAS_LIN = [0, 20, 40, 60, 80, 100].map(v => ({ valor: v, texto: fmt(v) }))
const MARCAS_LOG = Array.from({ length: 15 }, (_, i) => ({ valor: Math.pow(10, i - 12), texto: potencia10(i - 12), sub: `${10 * i} dB` }))
const L_MAX = 140

export function Decibeis() {
  const [log, setLog] = useState(false)
  const [LA, setLA] = useState(60)
  const [LB, setLB] = useState(70)
  const r = razaoIntensidades(LA, LB)
  const dif = LB - LA

  const frase =
    dif === 0 ? (
      <>Os dois sons têm a mesma intensidade.</>
    ) : dif > 0 ? (
      <>
        B é <strong>{fmtSig(r)}</strong> vezes mais intenso do que A.
      </>
    ) : (
      <>
        B é <strong>{fmtSig(1 / r)}</strong> vezes menos intenso do que A.
      </>
    )

  const grafico = (
    <Cartao titulo="Intensidade do som (W/m²)">
      <Interruptor log={log} onChange={setLog} />
      <Regua
        itens={SONS.map(s => ({ valor: IdedB(s.L), rotulo: `${s.nome} · ${s.L} dB` }))}
        marcadores={[
          { valor: IdedB(LA), rotulo: `A: ${fmt(LA)} dB`, cor: 'var(--laranja)' },
          { valor: IdedB(LB), rotulo: `B: ${fmt(LB)} dB`, cor: 'var(--roxo)' },
        ]}
        escala={ESCALA}
        logaritmica={log}
        marcasLin={MARCAS_LIN}
        marcasLog={MARCAS_LOG}
        titulo="I"
        ariaLabel="Eixo com a intensidade de sons do dia a dia"
      />
      <p className="secundario esc-nota">
        No eixo linear vai de 0 a 100 W/m²; no logarítmico, de 10⁻¹² a 10² W/m². A intensidade de referência é <Tex>{'I_0 = 10^{-12}\\ \\text{W/m}^2'}</Tex>, o
        limiar da audição.
      </p>
    </Cartao>
  )

  const lateral = (
    <Cartao titulo="Compara dois sons">
      <div className="esc-formula">
        <Tex bloco>{'L = 10\\log\\dfrac{I}{I_0}'}</Tex>
      </div>
      <Slider rotulo={'L_A'} valor={LA} min={0} max={L_MAX} passo={1} unidade="dB" onChange={setLA} />
      <Slider rotulo={'L_B'} valor={LB} min={0} max={L_MAX} passo={1} unidade="dB" onChange={setLB} />
      <div className="linha-btns">
        <button className="btn" onClick={() => setLB(Math.min(L_MAX, LA + 10))} disabled={LA + 10 > L_MAX}>
          B = A + 10 dB
        </button>
        <button className="btn" onClick={() => setLB(Math.min(L_MAX, LA + 3))} disabled={LA + 3 > L_MAX}>
          B = A + 3 dB
        </button>
      </div>
      <div className="esc-formula" style={{ marginTop: 10 }}>
        <Tex bloco>{`\\dfrac{I_B}{I_A} = 10^{\\frac{L_B - L_A}{10}} = 10^{\\frac{${fmtTex(dif)}}{10}} ${Number.isInteger(dif / 10) ? '=' : '\\approx'} ${fmtSigTex(r)}`}</Tex>
      </div>
      <p className="esc-grande">{frase}</p>
      <table className="props esc-sons">
        <tbody>
          {SONS.map(s => (
            <tr key={s.nome}>
              <td>
                {s.nome}
                <span className="esc-muted"> · {s.L} dB · {fmtSig(IdedB(s.L))} W/m²</span>
              </td>
              <td className="esc-ab">
                <button aria-pressed={LA === s.L} onClick={() => setLA(s.L)} aria-label={`Usar ${s.nome} como som A`}>
                  A
                </button>
                <button aria-pressed={LB === s.L} onClick={() => setLB(s.L)} aria-label={`Usar ${s.nome} como som B`}>
                  B
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Cartao>
  )

  return (
    <>
      <Duas grafico={grafico} lateral={lateral} />
      <div className="esc-baixo">
        <Explora
          perguntas={[
            {
              pergunta: <p>Com o eixo linear, quais sons consegues distinguir uns dos outros?</p>,
              opcoes: ['Todos', 'Só o avião a jato; os outros ficam encostados a 0', 'Nenhum'],
              correta: 1,
              conclusao: (
                <p>
                  Só o avião (100 W/m²) se destaca. O concerto tem 0,1 W/m², a conversa 0,000 001 W/m²: numa régua linear ficam todos em cima do zero. O ouvido
                  humano ouve sons com intensidades entre 10⁻¹² e 10² W/m², 14 ordens de grandeza. Por isso se usa uma escala logarítmica.
                </p>
              ),
            },
            {
              pergunta: <p>Um sussurro tem 30 dB e uma conversa 60 dB. Quantas vezes é mais intensa a conversa?</p>,
              opcoes: ['2 vezes', '30 vezes', '1000 vezes'],
              correta: 2,
              conclusao: (
                <p>
                  <Tex>{'10^{\\frac{60-30}{10}} = 10^3 = 1000'}</Tex>. O nível em decibéis duplicou, mas a intensidade ficou 1000 vezes maior.
                </p>
              ),
            },
            {
              pergunta: <p>Experimenta "B = A + 10 dB" com vários valores de A. Somar 10 dB ao nível faz à intensidade o quê?</p>,
              opcoes: ['Soma 10 W/m²', 'Multiplica por 10', 'Multiplica por 2'],
              correta: 1,
              conclusao: (
                <p>
                  Multiplica por 10, seja qual for o som de partida: <Tex>{'10\\log(10I/I_0) = 10 + 10\\log(I/I_0)'}</Tex>. Somar na escala logarítmica é multiplicar
                  na grandeza.
                </p>
              ),
            },
            {
              pergunta: <p>Um altifalante produz 60 dB. Ligas um segundo igual (a intensidade duplica). Qual passa a ser o nível?</p>,
              opcoes: ['120 dB', 'cerca de 63 dB', '70 dB'],
              correta: 1,
              conclusao: (
                <p>
                  <Tex>{'L = 10\\log\\dfrac{2I}{I_0} = 10\\log 2 + 60 \\approx 63\\ \\text{dB}'}</Tex>. Duplicar a intensidade só soma cerca de 3 dB; confirma com "B = A
                  + 3 dB".
                </p>
              ),
            },
          ]}
        />
        <DesafioDB />
      </div>
    </>
  )
}

const NOMES_FATOR: Record<number, string> = { 1: '10', 2: '100', 3: '1000', 4: '10 000' }

function DesafioDB() {
  const [q, setQ] = useState({ L: 40, k: 2 })
  const [txt, setTxt] = useState('')
  const certo = q.L + 10 * q.k
  return (
    <Desafio
      titulo="Desafio: decibéis"
      onNovo={() => {
        let n = q
        while (n.L === q.L && n.k === q.k) n = { L: 20 + 10 * Math.floor(Math.random() * 6), k: 1 + Math.floor(Math.random() * 4) }
        setQ(n)
        setTxt('')
      }}
      verificar={() => {
        const v = lerNumero(txt)
        if (v === null) return { ok: false, dica: 'Escreve um número de decibéis.' }
        if (Math.abs(v - certo) < 0.5) return { ok: true, dica: `${NOMES_FATOR[q.k]} = ${potencia10(q.k)}, logo o nível sobe ${10 * q.k} dB: ${q.L} + ${10 * q.k} = ${certo} dB.` }
        if (Math.abs(v - q.L * Math.pow(10, q.k)) < 0.5) return { ok: false, dica: 'Os decibéis não se multiplicam: é a intensidade que fica multiplicada.' }
        return { ok: false, dica: 'Lembra-te: cada fator 10 na intensidade soma 10 dB ao nível.' }
      }}
    >
      <p>
        Um som tem {q.L} dB. Outro é {NOMES_FATOR[q.k]} vezes mais intenso. Qual é o nível sonoro do segundo?
      </p>
      <Campo rotulo="L =" valor={txt} onChange={setTxt} unidade="dB" />
    </Desafio>
  )
}
