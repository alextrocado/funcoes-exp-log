import { useMemo, useState } from 'react'
import { Plot } from '../../plot/Plot'
import { Curva, Ponto, Rotulo } from '../../plot/primitives'
import { Cartao, Duas, Legenda, Propriedades } from '../../ui/Cartao'
import { Slider } from '../../ui/Slider'
import { Tex } from '../../ui/Tex'
import { Explora } from '../../ui/Explora'
import { Desafio } from '../../ui/Desafio'
import { fmt, fmtTex } from '../../math/format'
import { CartaoEquacao, Intersecao, RetaK, coordTex, num, numTex } from './Comum'
import { capital, desafioTaxa, efetiva, tempoJuro } from './modelos'

const CAPS: { nome: string; n: number }[] = [
  { nome: 'anual', n: 1 },
  { nome: 'semestral', n: 2 },
  { nome: 'trimestral', n: 4 },
  { nome: 'mensal', n: 12 },
  { nome: 'diária', n: 365 },
  { nome: 'contínua', n: Infinity },
]
const T_MAX = 30

/** Extremo "bonito" (1, 2, 2,5, 5 × 10ᵏ) acima de v, para a janela não saltar a cada passo do slider. */
function teto(v: number): number {
  const p = Math.pow(10, Math.floor(Math.log10(v)))
  for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p
  return 10 * p
}

const nTex = (n: number) => (n === Infinity ? '' : String(n))

export default function Juro() {
  const [C0, setC0] = useState(1000)
  const [rPct, setRPct] = useState(4)
  const [iCap, setICap] = useState(0)
  const [comparar, setComparar] = useState(true)
  const [alvo, setAlvo] = useState(2000)
  const [seed, setSeed] = useState(() => 1 + Math.floor(Math.random() * 1e6))
  const [mostrarAlvo, setMostrarAlvo] = useState(false)
  const d = useMemo(() => desafioTaxa(seed), [seed])

  const r = rPct / 100
  const { nome, n } = CAPS[iCap]
  const C = useMemo(() => (t: number) => capital(C0, r, n, t), [C0, r, n])
  const Ccont = useMemo(() => (t: number) => capital(C0, r, Infinity, t), [C0, r])
  const t = tempoJuro(C0, r, n, alvo)
  const yMax = teto(Math.max(capital(C0, r, Infinity, T_MAX), mostrarAlvo ? d.C : 0) * 1.08)
  const view = { xMin: -1.5, xMax: T_MAX + 1.5, yMin: -0.06 * yMax, yMax }
  const passoK = yMax > 20000 ? 100 : 10

  const expressao =
    n === Infinity
      ? `C(t) = ${numTex(C0, 0)}\\,e^{${fmtTex(r, 4)}\\,t}`
      : n === 1
        ? `C(t) = ${numTex(C0, 0)}\\times(1+${fmtTex(r, 4)})^{t}`
        : `C(t) = ${numTex(C0, 0)}\\left(1+\\tfrac{${fmtTex(r, 4)}}{${nTex(n)}}\\right)^{${nTex(n)}t}`

  const grafico = (
    <>
      <Plot view={view} altura={470} rotulosEixos={{ x: 't (anos)', y: 'C (€)' }} ariaLabel="Capital em função do tempo">
        {comparar && n !== Infinity && <Curva f={Ccont} dominio={[0, 400]} cor="var(--roxo)" tracejado espessura={2} />}
        <Curva f={C} dominio={[0, 400]} />
        {mostrarAlvo && (
          <>
            <Ponto x={d.t} y={d.C} cor="var(--vermelho)" r={7} oco />
            <Rotulo x={d.t} y={d.C} tex={coordTex(String(d.t), numTex(d.C, 2))} cor="var(--vermelho)" dx={12} dy={-16} />
          </>
        )}
        <RetaK k={alvo} onK={setAlvo} passo={passoK} min={0} max={yMax} nome="C" />
        <Intersecao t={t} k={alvo} casasT={2} casasY={0} />
      </Plot>
      <Legenda
        itens={[
          ['var(--azul)', <>capitalização {nome}</>],
          ...(comparar && n !== Infinity ? [['var(--roxo)', 'capitalização contínua'] as [string, string]] : []),
          ['var(--laranja)', <Tex>{`C = ${numTex(alvo, 0)}`}</Tex>],
          ['var(--rosa)', 'solução lida no gráfico'],
          ...(mostrarAlvo ? [['var(--vermelho)', 'ponto do desafio'] as [string, string]] : []),
        ]}
      />
      <Cartao titulo="Taxa nominal e taxa efetiva">
        <div className="md-rolar">
          <table className="md-tabela">
            <thead>
              <tr>
                <th>Capitalização</th>
                <th>n</th>
                <th>Taxa efetiva anual</th>
                <th>C(10)</th>
              </tr>
            </thead>
            <tbody>
              {CAPS.map((c, i) => (
                <tr key={c.nome} className={i === iCap ? 'atual' : undefined}>
                  <td>{c.nome}</td>
                  <td>{c.n === Infinity ? '—' : c.n}</td>
                  <td>{fmt(100 * efetiva(r, c.n), 4)} %</td>
                  <td>{num(capital(C0, r, c.n, 10), 2)} €</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="md-nota">
          Taxa nominal <Tex>{`r = ${fmtTex(rPct, 2)}\\,\\%`}</Tex>. Taxa efetiva: <Tex>{'\\left(1+\\tfrac{r}{n}\\right)^n - 1'}</Tex>; na capitalização contínua,{' '}
          <Tex>{'e^r - 1'}</Tex>.
        </p>
      </Cartao>
    </>
  )

  const lateral = (
    <>
      <Cartao titulo="Juro composto">
        <p style={{ marginTop: 0 }}>
          Um capital <Tex>{'C_0'}</Tex> é aplicado à taxa anual nominal <Tex>{'r'}</Tex>, com os juros somados ao capital <Tex>{'n'}</Tex> vezes por ano:
        </p>
        <Tex bloco>{'C(t) = C_0\\left(1+\\tfrac{r}{n}\\right)^{nt}'}</Tex>
        <Slider rotulo="C_0" valor={C0} min={500} max={5000} passo={100} unidade="€" onChange={setC0} />
        <Slider rotulo="r \text{ (taxa nominal)}" valor={rPct} min={0.5} max={10} passo={0.05} unidade="%" onChange={setRPct} formato={v => fmt(v, 2)} />
        <Slider rotulo="\text{capitalização}" valor={iCap} min={0} max={CAPS.length - 1} passo={1} onChange={setICap} formato={i => CAPS[i].nome + (CAPS[i].n === Infinity ? '' : ` (n = ${CAPS[i].n})`)} />
        <div className="destaque">
          <Tex bloco>{expressao}</Tex>
        </div>
        <Propriedades
          linhas={[
            ['Taxa efetiva anual', <strong>{fmt(100 * efetiva(r, n), 3)} %</strong>],
            ['Capital ao fim de 10 anos', `${num(C(10), 2)} €`],
          ]}
        />
        {n !== Infinity && (
          <label className="md-check">
            <input type="checkbox" checked={comparar} onChange={e => setComparar(e.target.checked)} />
            Comparar com a capitalização contínua <Tex>{'C_0\\,e^{rt}'}</Tex>
          </label>
        )}
      </Cartao>
      <CartaoEquacao
        equacao={`${expressao.replace('C(t) = ', '')} = ${numTex(alvo, 0)}`}
        k={alvo}
        onK={v => setAlvo(Math.round(v))}
        casasK={0}
        min={0}
        max={1e6}
        unidadeK="€"
        solucao={t !== null ? <>O capital chega a {num(alvo, 0)} € ao fim de <strong>t ≈ {fmt(t, 2)} anos</strong>.</> : null}
        semSolucao={<>Não tem solução com <Tex>{'t \\ge 0'}</Tex>: o capital começa em {num(C0, 0)} € e só aumenta.</>}
        foraJanela={t !== null && t > T_MAX}
      />
      <Explora
        perguntas={[
          {
            pergunta: <p>Com <Tex>{'r = 4\\,\\%'}</Tex>, percorre as capitalizações e olha para a taxa efetiva. O que acontece quando <Tex>{'n'}</Tex> aumenta?</p>,
            opcoes: ['Aumenta sem limite.', <>Aumenta, mas aproxima-se de um valor: <Tex>{'e^{0{,}04} - 1 \\approx 4{,}081\\,\\%'}</Tex>.</>, 'Não muda: é sempre 4 %.'],
            correta: 1,
            conclusao: (
              <p>
                Capitalizar mais vezes rende mais, mas cada vez menos: <Tex>{'\\left(1+\\tfrac{r}{n}\\right)^n'}</Tex> aproxima-se de <Tex>{'e^r'}</Tex>. A
                capitalização contínua, <Tex>{'C_0\\,e^{rt}'}</Tex>, é o limite.
              </p>
            ),
          },
          {
            pergunta: <p>Uma taxa nominal de 4 % com capitalização mensal rende, num ano, exatamente 4 %?</p>,
            opcoes: ['Sim, é essa a taxa.', 'Não: rende mais, cerca de 4,07 %.', 'Não: rende menos, porque 4 ÷ 12 é pouco.'],
            correta: 1,
            conclusao: (
              <p>
                A taxa nominal é dividida pelos períodos (<Tex>{'0{,}04 \\div 12'}</Tex> por mês), mas os juros de cada mês também rendem juros:{' '}
                <Tex>{'\\left(1+\\tfrac{0{,}04}{12}\\right)^{12} - 1\\approx 4{,}074\\,\\%'}</Tex>. Essa é a taxa efetiva.
              </p>
            ),
          },
          {
            pergunta: <p>Põe a reta no dobro do capital inicial e lê o tempo de duplicação. Depois muda <Tex>{'C_0'}</Tex> (e põe a reta outra vez no dobro). O tempo muda?</p>,
            opcoes: [<>Sim: com mais capital, duplica mais depressa.</>, <>Não: o tempo de duplicação não depende de <Tex>{'C_0'}</Tex>.</>],
            correta: 1,
            conclusao: (
              <p>
                <Tex>{'C_0\\left(1+\\tfrac{r}{n}\\right)^{nt} = 2C_0 \\Leftrightarrow \\left(1+\\tfrac{r}{n}\\right)^{nt} = 2'}</Tex>: o <Tex>{'C_0'}</Tex>{' '}
                desaparece. A 4 % com capitalização anual, o capital duplica em cerca de 17,67 anos.
              </p>
            ),
          },
        ]}
      />
      <Desafio
        titulo="Desafio: qual é a taxa nominal?"
        textoBotao="Verificar a minha taxa"
        onNovo={() => setSeed(s => s + 1)}
        verificar={() => {
          if (C0 !== d.C0) return { ok: false, dica: `Começa por pôr C₀ = ${num(d.C0, 0)} €.` }
          if (n !== d.n) return { ok: false, dica: `A capitalização tem de ser ${CAPS.find(c => c.n === d.n)!.nome}.` }
          const Ct = capital(C0, r, n, d.t)
          if (Math.abs(r - d.r) < 1e-6)
            return { ok: true, dica: `r = ${fmt(100 * d.r, 2)} %: C(${d.t}) = ${num(Ct, 2)} €. A taxa efetiva é ${fmt(100 * efetiva(d.r, d.n), 3)} %.` }
          return { ok: false, dica: `Com r = ${fmt(rPct, 2)} %, C(${d.t}) = ${num(Ct, 2)} €. ${Ct < d.C ? 'Precisas de uma taxa maior.' : 'Precisas de uma taxa menor.'}` }
        }}
      >
        <p style={{ marginTop: 0 }}>
          Um depósito de <strong>{num(d.C0, 0)} €</strong>, com capitalização <strong>{CAPS.find(c => c.n === d.n)!.nome}</strong>, passou a{' '}
          <strong>{num(d.C, 2)} €</strong> ao fim de <strong>{d.t} anos</strong>. Qual é a taxa anual nominal? Ajusta <Tex>{'r'}</Tex> até o gráfico passar pelo
          ponto do desafio.
        </p>
        <label className="md-check">
          <input type="checkbox" checked={mostrarAlvo} onChange={e => setMostrarAlvo(e.target.checked)} />
          Mostrar o ponto <Tex>{coordTex(String(d.t), numTex(d.C, 2))}</Tex> no gráfico
        </label>
      </Desafio>
    </>
  )

  return <Duas grafico={grafico} lateral={lateral} />
}
