import { useState } from 'react'
import { fmt, fmtTex } from '../../math/format'
import { Cartao, Duas, Propriedades } from '../../ui/Cartao'
import { Desafio } from '../../ui/Desafio'
import { Explora } from '../../ui/Explora'
import { Slider } from '../../ui/Slider'
import { Tex } from '../../ui/Tex'
import { Campo } from './Campo'
import { decimalDeLogMAR, decimalTabela, lerNumero, LINHAS_LOGMAR, logMARdeDecimal, RAZAO_LINHAS } from './escalas'
import type { Escala } from './escalas'
import { Interruptor, Regua } from './Regua'

const ESCALA: Escala = { lin: [0, 1], log: [-1, 0] }
const MARCAS_LIN = [0, 0.2, 0.4, 0.6, 0.8, 1].map(v => ({ valor: v, texto: fmt(v, 1) }))
const MARCAS_LOG = LINHAS_LOGMAR.map(m => ({ valor: decimalDeLogMAR(m), texto: fmt(m, 1), sub: m === 1 ? '(logMAR)' : undefined }))
const LETRAS = ['DSRKN', 'CKZOH', 'ONRKD', 'KZVDC', 'VSHZO', 'HDKCR', 'CRHSN', 'SVZDK', 'NCVOZ', 'RHSON', 'DKSNV']
const ALTURA_0 = 6 // altura da letra na linha logMAR 0,0 (unidades do desenho)

/** Tabela de optotipos: cada linha é 10^0,1 ≈ 1,26 vezes maior do que a seguinte. */
function Tabela({ m, onEscolhe }: { m: number; onEscolhe: (m: number) => void }) {
  const W = 760
  const CX = 380
  let y = 14
  const linhas = LINHAS_LOGMAR.map((lm, i) => {
    const s = ALTURA_0 * Math.pow(10, lm)
    const topo = y
    y += s * 1.55 + 6
    return { lm, s, topo, letras: LETRAS[i] }
  })
  const H = y + 6
  return (
    <svg className="esc-tabela" viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Tabela de optotipos com linhas de logMAR 1,0 a 0,0">
      <rect x={0} y={0} width={W} height={H} fill="white" rx={10} />
      {linhas.map(({ lm, s, topo, letras }) => {
        const ativa = Math.abs(lm - m) < 1e-9
        const meio = topo + (s * 1.55) / 2
        return (
          <g key={lm} onClick={() => onEscolhe(lm)} style={{ cursor: 'pointer' }}>
            <rect x={4} y={topo - 2} width={W - 8} height={s * 1.55 + 4} rx={6} fill={ativa ? 'rgba(255,140,0,0.16)' : 'transparent'} stroke={ativa ? 'rgb(255,140,0)' : 'none'} strokeWidth={2} />
            <text x={16} y={meio + 5} className="esc-tab-num" fill="#5d6680">
              {fmt(decimalTabela(lm), 3)}
            </text>
            <text x={W - 16} y={meio + 5} textAnchor="end" className="esc-tab-num" fill="#5d6680">
              {fmt(lm, 1)}
            </text>
            {letras.split('').map((c, k) => (
              <text key={k} x={CX + (k - 2) * 2 * s} y={topo + s * 0.275 + s} textAnchor="middle" fontSize={s * 1.38} className="esc-optotipo" fill="#111">
                {c}
              </text>
            ))}
          </g>
        )
      })}
      <text x={16} y={10} className="esc-tab-cab" fill="#5d6680">
        decimal
      </text>
      <text x={W - 16} y={10} textAnchor="end" className="esc-tab-cab" fill="#5d6680">
        logMAR
      </text>
    </svg>
  )
}

export function Acuidade() {
  const [log, setLog] = useState(false)
  const [m, setM] = useState(0.3)
  const d = decimalDeLogMAR(m)

  const grafico = (
    <>
      <Cartao titulo="Tabela de optotipos">
        <Tabela m={m} onEscolhe={setM} />
        <p className="secundario esc-nota">
          Desenho à escala entre linhas (não à escala real). Toca numa linha para a escolheres. Cada linha tem letras {fmt(RAZAO_LINHAS, 2)} vezes maiores do que a
          linha de baixo.
        </p>
      </Cartao>
      <Cartao titulo="As linhas da tabela num eixo">
        <Interruptor log={log} onChange={setLog} />
        <Regua
          itens={LINHAS_LOGMAR.map(lm => ({ valor: decimalDeLogMAR(lm), rotulo: fmt(decimalTabela(lm), 3), ativo: Math.abs(lm - m) < 1e-9, cor: 'var(--laranja)', onClick: () => setM(lm) }))}
          escala={ESCALA}
          logaritmica={log}
          marcasLin={MARCAS_LIN}
          marcasLog={MARCAS_LOG}
          titulo="acuidade decimal"
          ariaLabel="Eixo com a acuidade decimal das linhas da tabela"
        />
        <p className="secundario esc-nota">
          Cada etiqueta é uma linha da tabela (acuidade decimal). No eixo logarítmico, as marcas por baixo dão o logMAR de cada linha.
        </p>
      </Cartao>
    </>
  )

  const lateral = (
    <Cartao titulo="A linha escolhida">
      <Slider rotulo={'\\text{logMAR}'} valor={m} min={0} max={1} passo={0.1} onChange={v => setM(Math.round(v * 10) / 10)} formato={v => fmt(v, 1)} />
      <div className="esc-formula">
        <Tex bloco>{'\\text{logMAR} = -\\log(\\text{acuidade decimal})'}</Tex>
        <Tex bloco>{`\\text{decimal} = 10^{-${fmtTex(m, 1)}} ${m === 0 || m === 1 ? '=' : '\\approx'} ${fmtTex(d, 3)}`}</Tex>
      </div>
      <Propriedades
        linhas={[
          ['Acuidade decimal (tabela)', fmt(decimalTabela(m), 3)],
          ['Tamanho das letras', m === 0 ? 'o da linha 0,0' : `${fmt(Math.pow(10, m), 2)} vezes o da linha 0,0`],
          ['Linha seguinte (−0,1 logMAR)', m === 0 ? '— (última linha)' : `letras ÷ ${fmt(RAZAO_LINHAS, 2)}`],
        ]}
      />
      <div className="esc-previa" aria-hidden="true">
        <span style={{ fontSize: `${10 * Math.pow(10, m)}px` }}>{LETRAS[Math.round((1 - m) * 10)][0]}</span>
      </div>
      <p className="secundario esc-nota">Quanto menor o logMAR, melhor a visão: 0,0 corresponde à acuidade decimal 1,0 (a visão "normal").</p>
    </Cartao>
  )

  return (
    <>
      <Duas grafico={grafico} lateral={lateral} />
      <div className="esc-baixo">
        <Explora
          perguntas={[
            {
              pergunta: <p>De uma linha da tabela para a de cima, o tamanho das letras é multiplicado sempre pelo mesmo número. Qual?</p>,
              opcoes: ['1,1', 'cerca de 1,26', '2'],
              correta: 1,
              conclusao: (
                <p>
                  <Tex>{'10^{0{,}1} \\approx 1{,}26'}</Tex>. Os tamanhos estão em progressão geométrica; o logaritmo transforma essa razão constante num passo constante
                  de 0,1 no logMAR.
                </p>
              ),
            },
            {
              pergunta: <p>Põe o eixo em modo linear. As linhas da tabela ficam igualmente espaçadas?</p>,
              opcoes: ['Sim', 'Não: apertadas perto de 0,1 e afastadas perto de 1,0'],
              correta: 1,
              conclusao: (
                <p>
                  Não. Na escala decimal, o salto de 0,8 para 1,0 parece enorme e o de 0,1 para 0,125 minúsculo, mas ambos são "uma linha". No eixo logarítmico (o
                  logMAR) todos os passos ficam iguais.
                </p>
              ),
            },
            {
              pergunta: <p>Uma acuidade decimal de 0,5 corresponde a que logMAR?</p>,
              opcoes: ['0,5', 'cerca de 0,3', '0,7'],
              correta: 1,
              conclusao: (
                <p>
                  <Tex>{'-\\log 0{,}5 = \\log 2 \\approx 0{,}3'}</Tex>. Ler a linha 0,5 é ver letras com o dobro do tamanho das da linha 1,0.
                </p>
              ),
            },
            {
              pergunta: <p>A Ana passou de 0,1 para 0,2 (decimal) e o Rui de 0,5 para 1,0. Quem melhorou mais, em logMAR?</p>,
              opcoes: ['A Ana', 'O Rui', 'Melhoraram o mesmo'],
              correta: 2,
              conclusao: (
                <p>
                  O mesmo: ambos multiplicaram a acuidade por 2, e <Tex>{'\\log(2a) - \\log a = \\log 2 \\approx 0{,}3'}</Tex>. Ambos desceram cerca de 3 linhas.
                </p>
              ),
            },
          ]}
        />
        <DesafioAcuidade />
      </div>
    </>
  )
}

type Pergunta = { tipo: 'paraLogMAR' | 'paraDecimal'; m: number }

function DesafioAcuidade() {
  const [q, setQ] = useState<Pergunta>({ tipo: 'paraLogMAR', m: 0.6 })
  const [txt, setTxt] = useState('')
  return (
    <Desafio
      titulo="Desafio: converter"
      onNovo={() => {
        let n = q
        while (n.m === q.m) n = { tipo: Math.random() < 0.5 ? 'paraLogMAR' : 'paraDecimal', m: LINHAS_LOGMAR[1 + Math.floor(Math.random() * 9)] }
        setQ(n)
        setTxt('')
      }}
      verificar={() => {
        const v = lerNumero(txt)
        if (v === null) return { ok: false, dica: 'Escreve um número (por exemplo 0,4).' }
        if (q.tipo === 'paraLogMAR') {
          const certo = logMARdeDecimal(decimalTabela(q.m))
          if (Math.abs(v - certo) < 0.02) return { ok: true, dica: `−log ${fmt(decimalTabela(q.m), 3)} ≈ ${fmt(certo, 2)}, que na tabela é a linha ${fmt(q.m, 1)}.` }
          if (Math.abs(v + certo) < 0.02) return { ok: false, dica: 'Atenção ao sinal: logMAR = −log(decimal).' }
          return { ok: false, dica: 'logMAR = −log(decimal). Usa a calculadora ou procura a linha na tabela.' }
        }
        const certo = decimalDeLogMAR(q.m)
        if (Math.abs(v - certo) < 0.015) return { ok: true, dica: <><Tex>{`10^{-${fmtTex(q.m, 1)}} \\approx ${fmtTex(certo, 3)}`}</Tex>; na tabela aparece {fmt(decimalTabela(q.m), 3)}.</> }
        return { ok: false, dica: <><Tex>{'\\text{decimal} = 10^{-\\text{logMAR}}'}</Tex>. Usa a calculadora ou procura a linha na tabela.</> }
      }}
    >
      {q.tipo === 'paraLogMAR' ? (
        <p>Uma pessoa tem acuidade decimal {fmt(decimalTabela(q.m), 3)}. Qual é o seu logMAR (uma ou duas casas decimais)?</p>
      ) : (
        <p>Uma pessoa lê até à linha logMAR {fmt(q.m, 1)}. Qual é a sua acuidade decimal (duas casas decimais)?</p>
      )}
      <Campo rotulo={q.tipo === 'paraLogMAR' ? 'logMAR =' : 'decimal ='} valor={txt} onChange={setTxt} />
    </Desafio>
  )
}
