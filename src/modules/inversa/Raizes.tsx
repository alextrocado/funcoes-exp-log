import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { fmtTex } from '../../math/format'
import { Plot } from '../../plot/Plot'
import { Curva, Ponto, PontoArrastavel, Segmento } from '../../plot/primitives'
import { Cartao, Duas, Legenda, Propriedades } from '../../ui/Cartao'
import { Explora } from '../../ui/Explora'
import { Slider } from '../../ui/Slider'
import { Tex } from '../../ui/Tex'
import { Bissetriz, Estado } from './comum'
import { parTex } from './conjuntos'

const VISTA = { xMin: -4.5, xMax: 6.5, yMin: -3, yMax: 5 }
const Y_MAX = 6

/** raiz de índice n (real): ímpar em ℝ, par só para x ≥ 0 */
export function raizN(n: number, x: number): number {
  if (n % 2 === 1) return Math.sign(x) * Math.pow(Math.abs(x), 1 / n)
  return x >= 0 ? Math.pow(x, 1 / n) : NaN
}

/** o número muda ao ser escrito com estas casas decimais? */
const arredondado = (v: number, casas: number) => Math.abs(v - Number(v.toFixed(casas))) > 1e-10

/** número em TeX, com "≈" quando foi arredondado */
function valorTex(v: number): string {
  const casas = Math.abs(v) >= 1 ? 3 : 4
  return `${arredondado(v, casas) ? '\\approx' : '='} ${fmtTex(v, casas)}`
}

const radical = (q: number, dentro: string) => (q === 2 ? `\\sqrt{${dentro}}` : `\\sqrt[${q}]{${dentro}}`)
const potBase = (a: number) => (a < 0 || !Number.isInteger(a) ? `(${fmtTex(a)})` : fmtTex(a))

export function Raizes() {
  const [n, setN] = useState(2)
  const [a, setA] = useState(1.5)
  const [semRestricao, setSemRestricao] = useState(false)
  const par = n % 2 === 0
  const pot = useMemo(() => (x: number) => Math.pow(x, n), [n])
  const potRestrita = useMemo(() => (x: number) => (n % 2 === 0 && x < 0 ? NaN : Math.pow(x, n)), [n])
  const raiz = useMemo(() => (x: number) => raizN(n, x), [n])
  const raizNeg = useMemo(() => (x: number) => (x >= 0 ? -Math.pow(x, 1 / n) : NaN), [n])
  const aMax = Math.pow(Y_MAX, 1 / n)
  const aMin = par ? 0 : -aMax
  const aOk = Math.max(aMin, Math.min(aMax, a))
  const an = Math.pow(aOk, n)

  const [pa, setPa] = useState(8)
  const [p, setP] = useState(2)
  const [q, setQ] = useState(3)
  const v = Math.pow(pa, p / q)
  const ap = Math.pow(pa, p)
  const rq = Math.pow(pa, 1 / q)
  const ind = n === 2 ? '' : `[${n}]`

  const grafico = (
    <>
      <Plot view={VISTA} altura={470} mesmaEscala ariaLabel="Gráficos de x elevado a n e da raiz de índice n">
        <Bissetriz />
        {par && <Curva f={pot} opacidade={0.25} tracejado espessura={2} dominio={[-Infinity, 0]} />}
        {par && semRestricao && <Curva f={raizNeg} cor="var(--vermelho)" tracejado espessura={2.5} />}
        <Curva f={potRestrita} />
        <Curva f={raiz} cor="var(--roxo)" />
        <Segmento x1={aOk} y1={an} x2={an} y2={aOk} cor="var(--muted)" tracejado espessura={1.5} />
        <Ponto x={an} y={aOk} cor="var(--roxo)" r={6} rotulo={`A'${parTex(an, aOk)}`} rdx={10} rdy={16} />
        <PontoArrastavel
          x={aOk}
          y={an}
          rotulo={`A${parTex(aOk, an)}`}
          ariaLabel="Ponto A sobre o gráfico da potência"
          restringir={x => {
            const nx = Math.max(aMin, Math.min(aMax, Math.round(x * 20) / 20))
            return [nx, Math.pow(nx, n)]
          }}
          onChange={x => setA(x)}
        />
      </Plot>
      <Legenda
        itens={[
          ['var(--azul)', <>gráfico de <Tex>{`y = x^{${n}}`}</Tex>{par ? <>, restrita a <Tex>{'\\mathbb{R}_0^+'}</Tex></> : null}</>],
          ['var(--roxo)', <>gráfico de <Tex>{`y = \\sqrt${ind}{x}`}</Tex></>],
          ...(par && semRestricao ? ([['var(--vermelho)', 'reflexo do ramo x < 0']] as [string, ReactNode][]) : []),
        ]}
      />
    </>
  )

  const lateral = (
    <>
      <Cartao titulo="Potência e raiz">
        <Slider rotulo="n" valor={n} min={2} max={5} passo={1} onChange={v => setN(v)} />
        <Propriedades
          linhas={[
            [<>Função</>, <Tex>{`f(x) = x^{${n}}`}</Tex>],
            [<>Domínio considerado</>, <Tex>{par ? '\\mathbb{R}_0^+' : '\\mathbb{R}'}</Tex>],
            [<>Inversa</>, <Tex>{`f^{-1}(x) = \\sqrt${ind}{x}`}</Tex>],
            [<Tex>{'D_{f^{-1}}'}</Tex>, <Tex>{par ? '\\mathbb{R}_0^+' : '\\mathbb{R}'}</Tex>],
          ]}
        />
        <div className="inv-eq" style={{ marginTop: 12 }}>
          <Tex>{`\\sqrt${ind}{${potBase(aOk)}^{${n}}} = \\sqrt${ind}{${fmtTex(an, 3)}} ${arredondado(an, 3) ? '\\approx' : '='} ${fmtTex(aOk)}`}</Tex>
        </div>
        {par ? (
          <>
            <p className="secundario" style={{ fontSize: '0.92rem' }}>
              Com n par, <Tex>{`(-a)^{${n}} = a^{${n}}`}</Tex>: dois objetos com a mesma imagem. Em <Tex>{'\\mathbb{R}'}</Tex> a potência não é invertível;
              restringe-se a <Tex>{'\\mathbb{R}_0^+'}</Tex>.
            </p>
            <label className="inv-checks">
              <span>
                <input type="checkbox" checked={semRestricao} onChange={e => setSemRestricao(e.target.checked)} /> refletir também o ramo <Tex>{'x < 0'}</Tex>
              </span>
            </label>
            {semRestricao && (
              <Estado ok={false}>
                A curva refletida completa tem dois ramos, <Tex>{`\\sqrt${ind}{x}`}</Tex> e <Tex>{`-\\sqrt${ind}{x}`}</Tex>: cada <Tex>{'x > 0'}</Tex> teria duas imagens, por
                isso não é gráfico de uma função.
              </Estado>
            )}
          </>
        ) : (
          <p className="secundario" style={{ fontSize: '0.92rem' }}>
            Com n ímpar, <Tex>{`x^{${n}}`}</Tex> é invertível em <Tex>{'\\mathbb{R}'}</Tex>, e a raiz de índice ímpar de um número negativo existe: por exemplo{' '}
            <Tex>{`\\sqrt${ind}{${potBase(-2)}^{${n}}} = -2`}</Tex>.
          </p>
        )}
      </Cartao>
      <Cartao titulo="Potências de expoente fracionário">
        <Slider rotulo="a" valor={pa} min={0.5} max={9} passo={0.5} onChange={setPa} />
        <Slider rotulo="p" valor={p} min={-4} max={4} passo={1} onChange={setP} />
        <Slider rotulo="q" valor={q} min={1} max={5} passo={1} onChange={setQ} />
        <div className="inv-eq">
          {q === 1 ? (
            <Tex>{`${potBase(pa)}^{${p}} ${valorTex(v)}`}</Tex>
          ) : (
            <>
              <Tex>{`${potBase(pa)}^{\\frac{${p}}{${q}}} = ${radical(q, `${potBase(pa)}^{${p}}`)}${arredondado(ap, 4) ? '' : ` = ${radical(q, fmtTex(ap, 4))}`} ${valorTex(v)}`}</Tex>
              <br />
              <Tex>{`\\left(${radical(q, potBase(pa))}\\right)^{${p}}${Math.abs(rq - Math.round(rq)) < 1e-9 ? ` = ${potBase(Math.round(rq))}^{${p}}` : ''} ${valorTex(Math.pow(rq, p))}`}</Tex>
            </>
          )}
        </div>
        <p className="secundario" style={{ fontSize: '0.9rem', marginBottom: 0 }}>
          Para <Tex>{'a > 0'}</Tex>, <Tex>{'q \\in \\mathbb{N}'}</Tex> e <Tex>{'p \\in \\mathbb{Z}'}</Tex>: <Tex>{'a^{\\frac{p}{q}} = \\sqrt[q]{a^p}'}</Tex>.
          {p === 0 && <> Com p = 0 obténs <Tex>{'a^0 = 1'}</Tex>.</>}
        </p>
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
              pergunta: (
                <p>
                  Põe n = 3. O gráfico roxo é a reflexão de <Tex>{'y = x^3'}</Tex> em <Tex>{'y = x'}</Tex>. De que função é?
                </p>
              ),
              opcoes: [<Tex key="a">{'y = \\tfrac{1}{x^3}'}</Tex>, <Tex key="b">{'y = \\sqrt[3]{x}'}</Tex>, <Tex key="c">{'y = -x^3'}</Tex>],
              correta: 1,
              conclusao: (
                <p>
                  <Tex>{'y = \\sqrt[3]{x}'}</Tex>: a raiz cúbica é a inversa do cubo. Em geral, a radiciação de índice n é a operação inversa da potenciação de expoente
                  n: <Tex>{'\\sqrt[n]{a^n} = a'}</Tex> (com <Tex>{'a \\geq 0'}</Tex> quando n é par).
                </p>
              ),
            },
            {
              pergunta: (
                <p>
                  Põe n = 2 ou n = 4 e ativa "refletir também o ramo x &lt; 0". Porque é que, para n par, a potência tem de ser restringida a{' '}
                  <Tex>{'\\mathbb{R}_0^+'}</Tex>?
                </p>
              ),
              conclusao: (
                <p>
                  Porque <Tex>{'(-a)^n = a^n'}</Tex> quando n é par: a potência não é invertível em <Tex>{'\\mathbb{R}'}</Tex> (falha o teste da reta horizontal). Em{' '}
                  <Tex>{'\\mathbb{R}_0^+'}</Tex> já é, e a inversa é <Tex>{'\\sqrt[n]{x}'}</Tex>, definida só para <Tex>{'x \\geq 0'}</Tex>.
                </p>
              ),
            },
            {
              pergunta: (
                <p>
                  Usa o cartão das potências com a = 8, p = 2 e q = 3. Quanto vale <Tex>{'8^{\\frac{2}{3}}'}</Tex>?
                </p>
              ),
              opcoes: ['16/3', '4', '64'],
              correta: 1,
              conclusao: (
                <p>
                  <Tex>{'8^{\\frac{2}{3}} = \\sqrt[3]{8^2} = \\sqrt[3]{64} = 4'}</Tex>, ou, pela outra ordem, <Tex>{'(\\sqrt[3]{8})^2 = 2^2 = 4'}</Tex>. O denominador do
                  expoente é o índice da raiz e o numerador é o expoente da potência.
                </p>
              ),
            },
          ]}
        />
      </div>
    </>
  )
}
