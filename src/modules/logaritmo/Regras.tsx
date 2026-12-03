import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Plot } from '../../plot/Plot'
import type { Janela } from '../../plot/Plot'
import { Camada, Curva, Ponto, PontoArrastavel, Rotulo } from '../../plot/primitives'
import { Cartao, Legenda } from '../../ui/Cartao'
import { Desafio } from '../../ui/Desafio'
import { Explora } from '../../ui/Explora'
import type { Pergunta as PerguntaExplora } from '../../ui/Explora'
import { Slider } from '../../ui/Slider'
import { Tex } from '../../ui/Tex'
import { fmtTex } from '../../math/format'
import { lerNumero, logTex, perto } from '../laboratorio/partilhado/texto'
import { Grelha, Segmentado, SliderBase } from '../laboratorio/partilhado/ui'
import { gerarRegra } from './quizzes'

type Modo = 'produto' | 'quociente' | 'potencia' | 'mudanca'
const VIEW: Janela = { xMin: -1, xMax: 13, yMin: -3.5, yMax: 5 }
const VERDE = 'var(--verde)'
const ROXO = 'var(--roxo)'
const novaSemente = () => 1 + Math.floor(Math.random() * 1e6)
const encaixa = (x: number) => Math.min(10, Math.max(0.1, Math.round(x * 10) / 10))
const n3 = (v: number) => fmtTex(v, 3)

/** Segmento vertical grosso de (x, y0) a (x, y1), desviado dx px na horizontal. */
function Barra({ x, y0, y1, cor, dx = 0, seta }: { x: number; y0: number; y1: number; cor: string; dx?: number; seta?: boolean }) {
  return (
    <Camada>
      {({ toPx }) => {
        const [px, a] = toPx(x, y0)
        const [, b] = toPx(x, y1)
        if (![px, a, b].every(Number.isFinite) || Math.abs(b - a) < 0.5) return null
        const s = Math.sign(b - a)
        return (
          <g>
            <line x1={px + dx} y1={a} x2={px + dx} y2={b - (seta ? s * 6 : 0)} stroke={cor} strokeWidth={5} strokeLinecap="butt" opacity={0.9} className="traco" />
            {seta && <path d={`M${px + dx - 7},${b - s * 9} L${px + dx + 7},${b - s * 9} L${px + dx},${b} z`} fill={cor} />}
          </g>
        )
      }}
    </Camada>
  )
}

export default function Regras() {
  const [modo, setModo] = useState<Modo>('produto')
  const [a, setA] = useState(2)
  const [u, setU] = useState(2)
  const [v, setV] = useState(4)
  const [k, setK] = useState(3)
  const [xm, setXm] = useState(4)
  const [ref, setRef] = useState<'e' | '10'>('e')
  const [seed, setSeed] = useState(novaSemente)
  const [resp, setResp] = useState('')
  const [certo, setCerto] = useState(false)
  const q = useMemo(() => gerarRegra(seed), [seed])

  const L = (t: number) => Math.log(t) / Math.log(a)
  const fLog = useMemo(() => (t: number) => Math.log(t) / Math.log(a), [a])
  const bRef = ref === 'e' ? Math.E : 10
  const fRef = useMemo(() => (t: number) => Math.log(t) / Math.log(bRef), [bRef])
  const op = logTex(a)
  const opRef = ref === 'e' ? '\\ln' : '\\log'
  const Lu = L(u)
  const Lv = L(v)
  const w = modo === 'produto' ? u * v : modo === 'quociente' ? u / v : Math.pow(u, k)
  const Lw = L(w)
  const foraJanela = modo !== 'mudanca' && (w > VIEW.xMax || Math.abs(Lw) > VIEW.yMax)

  // ---------- gráfico ----------
  let desenho: ReactNode = null
  if (modo === 'produto' || modo === 'quociente') {
    desenho = (
      <>
        <Barra x={u} y0={0} y1={Lu} cor={VERDE} />
        <Barra x={v} y0={0} y1={Lv} cor={ROXO} />
        <Barra x={w} y0={0} y1={Lu} cor={VERDE} />
        <Barra x={w} y0={Lu} y1={modo === 'produto' ? Lu + Lv : Lu - Lv} cor={ROXO} seta />
        <Ponto x={w} y={Lw} r={6} rotulo={modo === 'produto' ? `\\log_a(uv)` : `\\log_a\\frac{u}{v}`} rdx={10} rdy={-4} />
        <Rotulo x={w} y={0} tex={modo === 'produto' ? 'uv' : '\\frac{u}{v}'} dx={0} dy={18} ancora="meio" cor="var(--azul)" />
        <PontoArrastavel x={u} y={Lu} onChange={nx => setU(encaixa(nx))} rotulo="u" ariaLabel="Ponto u" />
        <PontoArrastavel x={v} y={Lv} onChange={nx => setV(encaixa(nx))} rotulo="v" ariaLabel="Ponto v" />
      </>
    )
  } else if (modo === 'potencia') {
    const copias: ReactNode[] = []
    const n = Math.floor(Math.abs(k))
    const s = Math.sign(k)
    for (let i = 0; i < n; i++) copias.push(<Barra key={i} x={w} y0={s * i * Lu} y1={s * (i + 1) * Lu} cor={i % 2 ? 'color-mix(in srgb, var(--verde) 55%, white)' : VERDE} />)
    const resto = Math.abs(k) - n
    if (resto > 1e-9) copias.push(<Barra key="r" x={w} y0={s * n * Lu} y1={k * Lu} cor="color-mix(in srgb, var(--verde) 40%, white)" />)
    desenho = (
      <>
        <Barra x={u} y0={0} y1={Lu} cor={VERDE} />
        {copias}
        <Ponto x={w} y={Lw} r={6} rotulo="\log_a(u^k)" rdx={10} rdy={-4} />
        <Rotulo x={w} y={0} tex="u^k" dx={0} dy={18} ancora="meio" cor="var(--azul)" />
        <PontoArrastavel x={u} y={Lu} onChange={nx => setU(encaixa(nx))} rotulo="u" ariaLabel="Ponto u" />
      </>
    )
  } else {
    const yr = fRef(xm)
    desenho = (
      <>
        <Curva f={fRef} cor={ROXO} espessura={2.5} />
        <Barra x={xm} y0={0} y1={yr} cor={ROXO} dx={-5} />
        <Barra x={xm} y0={0} y1={L(xm)} cor="var(--azul)" dx={5} />
        <PontoArrastavel x={xm} y={L(xm)} onChange={nx => setXm(encaixa(nx))} rotulo="P" ariaLabel="Ponto P" />
      </>
    )
  }

  // ---------- painel ----------
  const igual = (x: number, y: number) => perto(x, y, 1e-9 * Math.max(1, Math.abs(x)))
  let painel: ReactNode
  if (modo === 'produto' || modo === 'quociente') {
    const soma = modo === 'produto' ? Lu + Lv : Lu - Lv
    const sinal = modo === 'produto' ? '+' : '-'
    painel = (
      <>
        <div className="lab-expr">
          <Tex>{modo === 'produto' ? `${op}(uv)=${op} u+${op} v` : `${op}\\frac{u}{v}=${op} u-${op} v`}</Tex>
        </div>
        <table className="tabela-valores">
          <tbody>
            <tr><td><Tex>{`${op} ${fmtTex(u)}`}</Tex></td><td><Tex>{`\\approx ${n3(Lu)}`}</Tex></td></tr>
            <tr><td><Tex>{`${op} ${fmtTex(v)}`}</Tex></td><td><Tex>{`\\approx ${n3(Lv)}`}</Tex></td></tr>
            <tr><td><Tex>{`${op} ${fmtTex(u)}${sinal}${op} ${fmtTex(v)}`}</Tex></td><td><Tex>{`\\approx ${n3(soma)}`}</Tex></td></tr>
            <tr className="ativa"><td><Tex>{`${op} ${fmtTex(w, 3)}`}</Tex></td><td><Tex>{`\\approx ${n3(Lw)}`}</Tex></td></tr>
          </tbody>
        </table>
        <p>{igual(soma, Lw) ? <span className="ok-verde">Iguais, para quaisquer u, v &gt; 0.</span> : null}</p>
      </>
    )
  } else if (modo === 'potencia') {
    painel = (
      <>
        <div className="lab-expr">
          <Tex>{`${op}\\left(u^{k}\\right)=k\\,${op} u`}</Tex>
        </div>
        <Slider rotulo="k" valor={k} min={-2} max={4} passo={0.5} onChange={setK} />
        <table className="tabela-valores">
          <tbody>
            <tr><td><Tex>{`${op} ${fmtTex(u)}`}</Tex></td><td><Tex>{`\\approx ${n3(Lu)}`}</Tex></td></tr>
            <tr><td><Tex>{`${fmtTex(k)}\\times ${op} ${fmtTex(u)}`}</Tex></td><td><Tex>{`\\approx ${n3(k * Lu)}`}</Tex></td></tr>
            <tr className="ativa"><td><Tex>{`${op}\\left(${fmtTex(u)}^{${fmtTex(k)}}\\right)`}</Tex></td><td><Tex>{`\\approx ${n3(Lw)}`}</Tex></td></tr>
          </tbody>
        </table>
      </>
    )
  } else {
    const yr = fRef(xm)
    const fator = Math.log(bRef) / Math.log(a)
    painel = (
      <>
        <div className="lab-expr">
          <Tex>{`${op} x=\\frac{${opRef} x}{${opRef} ${perto(a, Math.E) ? 'e' : fmtTex(a)}}`}</Tex>
        </div>
        <div className="bases-rapidas">
          <span>Base de partida:</span>
          <Segmentado rotulo="Base de partida" itens={[{ id: 'e', texto: 'ln (base e)' }, { id: '10', texto: 'log (base 10)' }]} valor={ref} onChange={setRef} />
        </div>
        <table className="tabela-valores">
          <tbody>
            <tr><td><Tex>{`${opRef} ${fmtTex(xm)}`}</Tex></td><td><Tex>{`\\approx ${n3(yr)}`}</Tex></td></tr>
            <tr><td><Tex>{`${op} ${fmtTex(xm)}`}</Tex></td><td><Tex>{`\\approx ${n3(L(xm))}`}</Tex></td></tr>
            <tr className="ativa">
              <td><Tex>{`\\dfrac{${op} ${fmtTex(xm)}}{${opRef} ${fmtTex(xm)}}`}</Tex></td>
              <td>{perto(xm, 1, 1e-9) ? 'em x = 1 ambos valem 0' : <Tex>{`\\approx ${n3(L(xm) / yr)}`}</Tex>}</td>
            </tr>
          </tbody>
        </table>
        <p>
          O gráfico de <Tex>{`y=${op} x`}</Tex> obtém-se do de <Tex>{`y=${opRef} x`}</Tex> por uma dilatação vertical de coeficiente{' '}
          <Tex>{`\\frac{1}{${opRef} ${perto(a, Math.E) ? 'e' : fmtTex(a)}}\\approx ${n3(fator)}`}</Tex>
          {fator < 0 ? ' (negativo: também há reflexão no eixo Ox, porque a < 1).' : '.'}
        </p>
      </>
    )
  }

  const legenda: [string, ReactNode][] =
    modo === 'mudanca'
      ? [['var(--azul)', <Tex key="a">{`y=${op} x`}</Tex>], [ROXO, <Tex key="r">{`y=${opRef} x`}</Tex>], ['var(--laranja)', 'P: arrasta']]
      : modo === 'potencia'
        ? [['var(--azul)', <Tex key="a">{`y=${op} x`}</Tex>], [VERDE, <span key="u">cópias de <Tex>{`${op} u`}</Tex></span>], ['var(--laranja)', 'u: arrasta']]
        : [['var(--azul)', <Tex key="a">{`y=${op} x`}</Tex>], [VERDE, <Tex key="u">{`${op} u`}</Tex>], [ROXO, <Tex key="v">{`${op} v`}</Tex>], ['var(--laranja)', 'u e v: arrasta']]

  return (
    <>
      <div style={{ marginBottom: 14 }}>
        <Segmentado
          rotulo="Regra"
          itens={[
            { id: 'produto', texto: 'Produto' },
            { id: 'quociente', texto: 'Quociente' },
            { id: 'potencia', texto: 'Potência' },
            { id: 'mudanca', texto: 'Mudança de base' },
          ]}
          valor={modo}
          onChange={setModo}
        />
      </div>
      <Grelha
        graf={
          <>
            <Plot view={VIEW} altura={460} ariaLabel="Gráfico do logaritmo com segmentos que mostram a regra operatória">
              <Curva f={fLog} espessura={3.5} />
              {desenho}
            </Plot>
            <Legenda itens={legenda} />
            {foraJanela && (
              <p className="secundario" style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                O ponto de abcissa {modo === 'potencia' ? 'uᵏ' : modo === 'produto' ? 'uv' : 'u/v'} está fora da janela: usa o botão − do gráfico ou diminui os valores.
              </p>
            )}
          </>
        }
        ctrl={
          <>
            <Cartao titulo={modo === 'mudanca' ? 'Mudança de base' : 'Verificação numérica'} etiqueta="ao vivo">
              <SliderBase tipo="log" a={a} onChange={setA} />
              {painel}
            </Cartao>
          </>
        }
        extra={
          <>
            <Explora key={modo} perguntas={PERGUNTAS[modo]} titulo={`Explora: ${NOMES[modo]}`} />
            <Desafio
              key={seed}
              titulo="Usa as regras"
              verificar={() => {
                const r = lerNumero(resp)
                if (r === null) return { ok: false, dica: 'Escreve um número (podes usar vírgula ou uma fração como 3/2).' }
                const ok = Math.abs(r - q.valor) <= q.tol
                if (ok) setCerto(true)
                return ok ? { ok, dica: '' } : { ok, dica: q.tol > 1e-3 ? 'Usa a mudança de base: divide dois logaritmos que a calculadora tenha (ln ou log). Arredonda às centésimas.' : 'Junta tudo num só logaritmo com as regras e calcula-o.' }
              }}
              onNovo={() => {
                setSeed(s => s + 1 + Math.floor(Math.random() * 997))
                setResp('')
                setCerto(false)
              }}
            >
              <p style={{ marginTop: 0 }}>{q.tol > 1e-3 ? 'Calcula, com aproximação às centésimas:' : 'Calcula sem calculadora:'}</p>
              <div className="lab-expr">
                <Tex>{`${q.tex}=\\ ?`}</Tex>
              </div>
              <div className="resposta">
                <label htmlFor="resp-regra">Resposta:</label>
                <input id="resp-regra" value={resp} onChange={e => setResp(e.target.value)} placeholder="ex.: 2" />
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
    </>
  )
}

const NOMES: Record<Modo, string> = { produto: 'produto', quociente: 'quociente', potencia: 'potência', mudanca: 'mudança de base' }

const PERGUNTAS: Record<Modo, PerguntaExplora[]> = {
  produto: [
    {
      pergunta: (
        <p>
          Arrasta <Tex>u</Tex> e <Tex>v</Tex>. Em <Tex>{'x=uv'}</Tex>, a barra verde mais a roxa chegam exatamente ao gráfico. O que concluis?
        </p>
      ),
      opcoes: [<Tex key="1">{'\\log_a(uv)=\\log_a u\\cdot\\log_a v'}</Tex>, <Tex key="2">{'\\log_a(uv)=\\log_a u+\\log_a v'}</Tex>, 'Só acontece para alguns valores'],
      correta: 1,
      conclusao: (
        <p>
          Para <Tex>{'u,v>0'}</Tex>: <Tex>{'\\log_a(uv)=\\log_a u+\\log_a v'}</Tex>. Vem de <Tex>{'a^{m}\\cdot a^{n}=a^{m+n}'}</Tex>: os expoentes somam-se.
        </p>
      ),
    },
    {
      pergunta: (
        <p>
          Será que <Tex>{'\\log_a(u+v)=\\log_a u+\\log_a v'}</Tex>? Experimenta <Tex>{'u=v=1'}</Tex>.
        </p>
      ),
      opcoes: ['Sim, sempre', 'Não, em geral são diferentes'],
      correta: 1,
      conclusao: (
        <p>
          Com <Tex>{'u=v=1'}</Tex>: <Tex>{'\\log_a 2\\neq 0=\\log_a 1+\\log_a 1'}</Tex>. Não há regra para o logaritmo de uma soma.
        </p>
      ),
    },
  ],
  quociente: [
    {
      pergunta: (
        <p>
          Põe <Tex>{'v>u'}</Tex>. Onde fica o ponto de abcissa <Tex>{'\\frac{u}{v}'}</Tex> e qual é o sinal de <Tex>{'\\log_a\\frac{u}{v}'}</Tex> (com <Tex>{'a>1'}</Tex>)?
        </p>
      ),
      opcoes: ['Entre 0 e 1; negativo', 'Depois de 1; positivo', 'Antes de 0; não existe'],
      correta: 0,
      conclusao: (
        <p>
          <Tex>{'\\log_a\\frac{u}{v}=\\log_a u-\\log_a v<0'}</Tex> quando <Tex>{'u<v'}</Tex> e <Tex>{'a>1'}</Tex>: a barra roxa desce mais do que a verde subiu.
        </p>
      ),
    },
    {
      pergunta: (
        <p>
          Põe <Tex>{'u=1'}</Tex>. O que obténs para <Tex>{'\\log_a\\frac{1}{v}'}</Tex>?
        </p>
      ),
      opcoes: [<Tex key="1">{'-\\log_a v'}</Tex>, <Tex key="2">{'\\frac{1}{\\log_a v}'}</Tex>, <Tex key="3">0</Tex>],
      correta: 0,
      conclusao: (
        <p>
          <Tex>{'\\log_a\\frac{1}{v}=\\log_a 1-\\log_a v=-\\log_a v'}</Tex>: os gráficos de <Tex>{'\\log_a x'}</Tex> e de <Tex>{'\\log_a\\frac1x'}</Tex> são simétricos em relação a{' '}
          <Tex>Ox</Tex>.
        </p>
      ),
    },
  ],
  potencia: [
    {
      pergunta: (
        <p>
          Com <Tex>{'k=3'}</Tex>, quantas cópias da barra <Tex>{'\\log_a u'}</Tex> são precisas para chegar a <Tex>{'\\log_a(u^3)'}</Tex>?
        </p>
      ),
      opcoes: ['1', '3', '9'],
      correta: 1,
      conclusao: (
        <p>
          <Tex>{'\\log_a(u^k)=k\\log_a u'}</Tex>. Vale também para <Tex>k</Tex> negativo ou fracionário (experimenta <Tex>{'k=-1'}</Tex> e <Tex>{'k=0{,}5'}</Tex>).
        </p>
      ),
    },
    {
      pergunta: (
        <p>
          Põe <Tex>{'k=0{,}5'}</Tex>. Que propriedade dos radicais aparece?
        </p>
      ),
      opcoes: [<Tex key="1">{'\\log_a\\sqrt{u}=\\frac12\\log_a u'}</Tex>, <Tex key="2">{'\\log_a\\sqrt{u}=\\sqrt{\\log_a u}'}</Tex>],
      correta: 0,
      conclusao: (
        <p>
          <Tex>{'\\sqrt{u}=u^{1/2}'}</Tex>, logo <Tex>{'\\log_a\\sqrt{u}=\\frac12\\log_a u'}</Tex>.
        </p>
      ),
    },
  ],
  mudanca: [
    {
      pergunta: (
        <p>
          Arrasta <Tex>P</Tex>. O quociente <Tex>{'\\frac{\\log_a x}{\\ln x}'}</Tex> depende de <Tex>x</Tex>?
        </p>
      ),
      opcoes: ['Sim, muda com x', <span key="2">Não: é sempre <Tex>{'\\frac{1}{\\ln a}'}</Tex></span>],
      correta: 1,
      conclusao: (
        <p>
          <Tex>{'\\log_a x=\\frac{\\ln x}{\\ln a}'}</Tex> (fórmula da mudança de base). O gráfico de <Tex>{'\\log_a'}</Tex> é uma dilatação vertical do de <Tex>\ln</Tex>, de
          coeficiente <Tex>{'\\frac{1}{\\ln a}'}</Tex>. O mesmo vale com qualquer outra base: <Tex>{'\\log_a x=\\frac{\\log_b x}{\\log_b a}'}</Tex>.
        </p>
      ),
    },
    {
      pergunta: (
        <p>
          Escolhe <Tex>{'a=\\tfrac12'}</Tex>. Que relação há entre <Tex>{'\\log_{1/2} x'}</Tex> e <Tex>{'\\log_2 x'}</Tex>?
        </p>
      ),
      opcoes: ['São iguais', <Tex key="2">{'\\log_{1/2}x=-\\log_2 x'}</Tex>, <Tex key="3">{'\\log_{1/2}x=\\frac12\\log_2 x'}</Tex>],
      correta: 1,
      conclusao: (
        <p>
          <Tex>{'\\log_{1/2}x=\\frac{\\ln x}{\\ln\\frac12}=\\frac{\\ln x}{-\\ln 2}=-\\log_2 x'}</Tex>: o coeficiente é negativo e o gráfico fica refletido em <Tex>Ox</Tex>.
        </p>
      ),
    },
  ],
}
