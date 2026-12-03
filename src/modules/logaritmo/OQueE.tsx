import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Plot } from '../../plot/Plot'
import type { Janela } from '../../plot/Plot'
import { Camada, Curva, Ponto, PontoArrastavel, Segmento } from '../../plot/primitives'
import { Cartao, Legenda } from '../../ui/Cartao'
import { Desafio } from '../../ui/Desafio'
import { Explora } from '../../ui/Explora'
import { Tex } from '../../ui/Tex'
import { fmtTex } from '../../math/format'
import { aproxTex, baseTex, lerNumero, logTex, perto } from '../laboratorio/partilhado/texto'
import { Grelha, Interruptor, SliderBase } from '../laboratorio/partilhado/ui'
import { gerarValorLog } from './quizzes'

const VIEW: Janela = { xMin: -3, xMax: 10, yMin: -4, yMax: 5 }
const novaSemente = () => 1 + Math.floor(Math.random() * 1e6)

/** Encaixa x numa potência inteira de a quando está perto (para dar logaritmos exatos). */
function encaixa(a: number, x: number): number {
  const k = Math.round(Math.log(x) / Math.log(a))
  const pk = Math.pow(a, k)
  if (Math.abs(x - pk) < 0.05 * Math.max(0.4, pk)) return pk
  return Math.round(x * 20) / 20
}

/** "Escada" logarítmica: pontos (aᵏ, k); cada degrau é ×a na horizontal e +1 na vertical. */
function Escada({ a }: { a: number }) {
  const ks: number[] = []
  for (let k = -6; k <= 8; k++) ks.push(k)
  return (
    <Camada>
      {({ toPx, view }) => (
        <g>
          {ks.map(k => {
            const x0 = Math.pow(a, k)
            const x1 = Math.pow(a, k + 1)
            if (Math.max(x0, x1) < view.xMin || Math.min(x0, x1) > view.xMax || k + 1 < view.yMin || k > view.yMax) return null
            const [p0x, p0y] = toPx(x0, k)
            const [p1x] = toPx(x1, k)
            const [, p2y] = toPx(x1, k + 1)
            const largura = Math.abs(p1x - p0x)
            return (
              <g key={k}>
                <line x1={p0x} y1={p0y} x2={p1x} y2={p0y} stroke="var(--verde)" strokeWidth={2.5} className="traco" />
                <line x1={p1x} y1={p0y} x2={p1x} y2={p2y} stroke="var(--verde)" strokeWidth={2.5} className="traco" />
                <circle cx={p0x} cy={p0y} r={3.5} fill="var(--verde)" />
                {largura > 34 && (
                  <text x={(p0x + p1x) / 2} y={p0y + 16} textAnchor="middle" fill="var(--verde)" fontSize={13} fontWeight={700}>
                    ×a
                  </text>
                )}
                {largura > 34 && Math.abs(p2y - p0y) > 22 && (
                  <text x={p1x + 5} y={(p0y + p2y) / 2 + 4} fill="var(--verde)" fontSize={13} fontWeight={700}>
                    +1
                  </text>
                )}
              </g>
            )
          })}
        </g>
      )}
    </Camada>
  )
}

export default function OQueE() {
  const [a, setA] = useState(2)
  const [x, setX] = useState(8)
  const [escada, setEscada] = useState(true)
  const [reflexo, setReflexo] = useState(true)
  const [seed, setSeed] = useState(novaSemente)
  const [resp, setResp] = useState('')
  const [certo, setCerto] = useState(false)
  const q = useMemo(() => gerarValorLog(seed), [seed])

  const L = (t: number) => Math.log(t) / Math.log(a)
  const fLog = useMemo(() => (t: number) => Math.log(t) / Math.log(a), [a])
  const fExp = useMemo(() => (t: number) => Math.pow(a, t), [a])
  const idt = useMemo(() => (t: number) => t, [])
  const y = L(x)
  const mudaA = (na: number) => {
    setA(na)
    setX(xv => encaixa(na, xv))
  }
  // texto: logₐ x = y ⇔ a^y = x, com valores exatos quando x é potência de a
  const k = Math.round(y)
  const exato = perto(y, k, 1e-9)
  const yT = exato ? String(k) : fmtTex(y, 2)
  // x exato com 2 casas, ou 1/n, ou aproximado
  const inv = Math.round(1 / x)
  const xExato = perto(x, Number(x.toFixed(2)), 1e-9) || (x < 1 && perto(1 / x, inv, 1e-9))
  const xT = perto(x, Number(x.toFixed(2)), 1e-9) ? fmtTex(x, 2) : x < 1 && perto(1 / x, inv, 1e-9) ? `\\frac{1}{${inv}}` : fmtTex(x, 3)
  const sinalY = exato && xExato ? '=' : '\\approx '
  const sinalX = xExato ? '=' : '\\approx '
  const op = logTex(a)
  const linhas = [-2, -1, 0, 1, 2, 3]
  const legenda: [string, ReactNode][] = [['var(--azul)', <Tex key="l">{`y=${op} x`}</Tex>]]
  if (reflexo) legenda.push(['var(--roxo)', <Tex key="e">{`y=${baseTex(a)}^{x}`}</Tex>])
  legenda.push(['var(--muted)', <Tex key="b">{'y=x'}</Tex>])
  if (escada) legenda.push(['var(--verde)', 'escada: ×a na horizontal, +1 na vertical'])
  legenda.push(['var(--laranja)', 'P: arrasta ao longo do gráfico'])

  return (
    <Grelha
      graf={
        <>
          <Plot view={VIEW} mesmaEscala altura={480} ariaLabel="Gráficos de y = a elevado a x e de y = logaritmo de base a de x">
            <Curva f={idt} cor="var(--muted)" espessura={1.5} tracejado opacidade={0.8} />
            {reflexo && <Curva f={fExp} cor="var(--roxo)" espessura={3} />}
            {escada && <Escada a={a} />}
            <Curva f={fLog} espessura={3.5} />
            {reflexo && Number.isFinite(y) && <Segmento x1={x} y1={y} x2={y} y2={x} cor="var(--muted)" tracejado espessura={1.5} />}
            {reflexo && <Ponto x={y} y={x} cor="var(--roxo)" r={6} rotulo="P'" rdx={-30} />}
            <Segmento x1={x} y1={0} x2={x} y2={y} cor="var(--laranja)" tracejado espessura={1.5} />
            <PontoArrastavel x={x} y={y} onChange={nx => setX(encaixa(a, Math.min(60, Math.max(0.02, nx))))} rotulo="P" ariaLabel="Ponto P sobre o gráfico do logaritmo" />
          </Plot>
          <Legenda itens={legenda} />
        </>
      }
      ctrl={
        <>
          <Cartao titulo="O logaritmo é um expoente">
            <div className="lab-expr">
              <Tex>{`${op} ${xT}${sinalY}${yT}\\iff ${baseTex(a)}^{${yT}}${exato ? sinalX : '\\approx '}${xT}`}</Tex>
            </div>
            <p>
              <Tex>{'\\log_a x'}</Tex> é o expoente a que é preciso elevar <Tex>a</Tex> para obter <Tex>x</Tex>. Só existe para <Tex>{'x>0'}</Tex>, porque <Tex>{'a^y>0'}</Tex>.
            </p>
            <SliderBase tipo="log" a={a} onChange={mudaA} max={10} bases={[0.5, 2, Math.E, 3, 10]} />
            <table className="tabela-valores" aria-label="Potências de a e os seus logaritmos">
              <thead>
                <tr>
                  <th>
                    <Tex>x</Tex>
                  </th>
                  <th>
                    <Tex>{`${op} x`}</Tex>
                  </th>
                </tr>
              </thead>
              <tbody>
                {linhas.map(j => {
                  const v = Math.pow(a, j)
                  return (
                    <tr key={j} className={'clicavel' + (perto(x, v, 1e-9) ? ' ativa' : '')} onClick={() => setX(v)}>
                      <td>
                        <Tex>{`${baseTex(a)}^{${j}}${aproxTex(v)}`}</Tex>
                      </td>
                      <td>
                        <Tex>{String(j)}</Tex>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <Interruptor ligado={escada} onChange={setEscada}>
              Mostrar a escada
            </Interruptor>
            <Interruptor ligado={reflexo} onChange={setReflexo}>
              Mostrar <Tex>{'y=a^x'}</Tex> e a reflexão em <Tex>{'y=x'}</Tex>
            </Interruptor>
          </Cartao>
        </>
      }
      extra={
        <>
          <Explora perguntas={PERGUNTAS} />
          <Desafio
            key={seed}
            titulo="Quanto vale?"
            verificar={() => {
              const v = lerNumero(resp)
              if (v === null) return { ok: false, dica: 'Escreve um número: inteiro, decimal ou fração (por exemplo 3/2).' }
              const ok = Math.abs(v - q.valor) <= q.tol
              if (ok) setCerto(true)
              return ok ? { ok, dica: '' } : { ok, dica: 'Pergunta-te: a que expoente tenho de elevar a base para obter este número?' }
            }}
            onNovo={() => {
              setSeed(s => s + 1 + Math.floor(Math.random() * 997))
              setResp('')
              setCerto(false)
            }}
          >
            <p style={{ marginTop: 0 }}>Calcula sem calculadora:</p>
            <div className="lab-expr">
              <Tex>{`${q.tex}=\\ ?`}</Tex>
            </div>
            <div className="resposta">
              <label htmlFor="resp-log">Resposta:</label>
              <input id="resp-log" value={resp} onChange={e => setResp(e.target.value)} inputMode="text" placeholder="ex.: 3/2" />
            </div>
            {certo && (
              <p className="destaque">
                <Tex>{q.explicacao}</Tex>
              </p>
            )}
          </Desafio>
        </>
      }
    />
  )
}

const PERGUNTAS = [
  {
    pergunta: (
      <p>
        Clica na linha <Tex>{'x=a^0'}</Tex> da tabela e muda a base. Quanto vale <Tex>{'\\log_a 1'}</Tex>?
      </p>
    ),
    opcoes: ['Depende da base', <Tex key="0">0</Tex>, <Tex key="1">1</Tex>],
    correta: 1,
    conclusao: (
      <p>
        <Tex>{'\\log_a 1=0'}</Tex> para qualquer base, porque <Tex>{'a^0=1'}</Tex>. Todos os gráficos <Tex>{'y=\\log_a x'}</Tex> passam em <Tex>{'(1,0)'}</Tex>, e todos os{' '}
        <Tex>{'y=a^x'}</Tex> passam em <Tex>{'(0,1)'}</Tex>.
      </p>
    ),
  },
  {
    pergunta: (
      <p>
        Segue a escada verde. Quando multiplicas <Tex>x</Tex> por <Tex>a</Tex>, o que acontece a <Tex>{'\\log_a x'}</Tex>?
      </p>
    ),
    opcoes: ['Também fica multiplicado por a', 'Aumenta 1', 'Fica igual'],
    correta: 1,
    conclusao: (
      <p>
        <Tex>{'\\log_a(a\\cdot x)=1+\\log_a x'}</Tex>: multiplicar na horizontal corresponde a somar na vertical. É a ideia por trás da regra{' '}
        <Tex>{'\\log_a(uv)=\\log_a u+\\log_a v'}</Tex>.
      </p>
    ),
  },
  {
    pergunta: (
      <p>
        Com <Tex>{'a>1'}</Tex>, para que valores de <Tex>x</Tex> é <Tex>{'\\log_a x<0'}</Tex>?
      </p>
    ),
    opcoes: [<Tex key="1">{'x<0'}</Tex>, <Tex key="2">{'0<x<1'}</Tex>, <Tex key="3">{'x>1'}</Tex>],
    correta: 1,
    conclusao: (
      <p>
        Para obter um número entre 0 e 1 é preciso um expoente negativo (<Tex>{'2^{-3}=\\frac18'}</Tex>). Com <Tex>{'0<a<1'}</Tex> acontece o contrário: <Tex>{'\\log_a x<0'}</Tex>{' '}
        quando <Tex>{'x>1'}</Tex>.
      </p>
    ),
  },
  {
    pergunta: (
      <p>
        Repara em <Tex>P</Tex> e <Tex>{"P'"}</Tex>. Que relação há entre os gráficos de <Tex>{'y=a^x'}</Tex> e <Tex>{'y=\\log_a x'}</Tex>?
      </p>
    ),
    opcoes: ['São simétricos em relação ao eixo Oy', <span key="2">São simétricos em relação à reta <Tex>{'y=x'}</Tex></span>, 'Não há relação'],
    correta: 1,
    conclusao: (
      <p>
        <Tex>{'y=\\log_a x\\iff x=a^y'}</Tex>: as duas funções são inversas uma da outra. Trocam domínio e contradomínio (<Tex>{'D_{\\log_a}=\\mathbb{R}^+'}</Tex>,{' '}
        <Tex>{"D'_{\\log_a}=\\mathbb{R}"}</Tex>) e os gráficos são simétricos em relação à bissetriz dos quadrantes ímpares.
      </p>
    ),
  },
]

