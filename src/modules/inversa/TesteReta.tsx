import { useMemo, useState } from 'react'
import { fmt, fmtTex, relTex } from '../../math/format'
import { raizes } from '../../math/numeric'
import { Plot } from '../../plot/Plot'
import { Curva, Ponto, RetaH, Rotulo, Segmento } from '../../plot/primitives'
import { Cartao, Duas, Legenda } from '../../ui/Cartao'
import { Desafio } from '../../ui/Desafio'
import { Explora } from '../../ui/Explora'
import { Tex } from '../../ui/Tex'
import { Estado, EscolhaFuncao } from './comum'
import type { Fn, IdGaleria, Minha } from './galeria'
import { funcaoDe, minhaInicial } from './galeria'

const VISTA = { xMin: -6, xMax: 6, yMin: -4, yMax: 7 }
const arred = (y: number) => Math.round(y * 100) / 100

export function TesteReta() {
  const [id, setId] = useState<IdGaleria>('x2')
  const [minha, setMinha] = useState<Minha>(() => minhaInicial('afim'))
  const [k, setK] = useState(2)
  const [veredicto, setVeredicto] = useState(false)
  const fn = useMemo(() => funcaoDe(id, minha), [id, minha])
  const sol = fn.resolve(k)
  const visiveis = sol === 'todas' ? [] : sol.filter(x => x > VISTA.xMin - 50 && x < VISTA.xMax + 50)
  const n = sol === 'todas' ? Infinity : sol.length
  const corPts = n >= 2 ? 'var(--vermelho)' : 'var(--verde)'
  const muda = (novo: IdGaleria) => {
    setId(novo)
    setVeredicto(false)
  }

  const fimFechado = fn.dominio.filter(i => i.loF && Number.isFinite(i.lo))

  const equacao = (() => {
    const lhs = `f(x) = ${fmtTex(k)}`
    if (sol === 'todas') return `${lhs}\\ \\text{é verdadeira para todo o } x \\in D_f`
    if (sol.length === 0) return `${lhs}\\ \\text{é impossível}`
    if (sol.every(x => relTex(x) === '=')) return `${lhs} \\Leftrightarrow ${sol.map(x => `x = ${fmtTex(x)}`).join(' \\lor ')}`
    return `${lhs}\\ \\text{tem por soluções}\\ ${sol.map(x => `x ${relTex(x)} ${fmtTex(x)}`).join(' \\lor ')}`
  })()

  const grafico = (
    <>
      <Plot view={VISTA} altura={470} ariaLabel="Gráfico da função e reta horizontal arrastável">
        <Curva f={fn.f} />
        {fimFechado.map((i, j) => (
          <Ponto key={j} x={i.lo} y={fn.f(i.lo)} r={5} />
        ))}
        {visiveis.map((x, j) => (
          <Segmento key={'s' + j} x1={x} y1={k} x2={x} y2={0} cor={corPts} tracejado espessura={1.5} />
        ))}
        <RetaH y={k} onChange={y => setK(arred(y))} rotulo={`y = ${fmtTex(k)}`} />
        {visiveis.map((x, j) => (
          <Ponto key={'p' + j} x={x} y={k} cor={corPts} r={7} />
        ))}
        {visiveis.length <= 3 &&
          visiveis.map((x, j) => <Rotulo key={'r' + j} x={x} y={0} tex={visiveis.length > 1 ? `x_${j + 1}` : 'x_1'} cor={corPts} dx={4} dy={k >= 0 ? 16 : -16} ancora="meio" />)}
      </Plot>
      <Legenda
        itens={[
          ['var(--azul)', <>gráfico de <Tex>{`f(x) = ${fn.tex}`}</Tex></>],
          ['var(--laranja)', 'reta horizontal (arrasta a pega)'],
          [corPts, 'pontos de interseção'],
        ]}
      />
    </>
  )

  const lateral = (
    <>
      <Cartao titulo="Escolhe a função">
        <EscolhaFuncao id={id} onId={muda} minha={minha} onMinha={m => { setMinha(m); setVeredicto(false) }} />
      </Cartao>
      <Cartao titulo="Teste da reta horizontal">
        <p className="inv-grande">
          A reta <Tex>{`y = ${fmtTex(k)}`}</Tex>{' '}
          {n === 0 ? (
            <strong style={{ color: 'var(--muted)' }}>não corta o gráfico</strong>
          ) : (
            <>
              corta o gráfico em{' '}
              <strong style={{ color: n >= 2 ? 'var(--vermelho)' : 'var(--verde)' }}>
                {n === Infinity ? 'infinitos pontos' : n === 1 ? '1 ponto' : `${n} pontos`}
              </strong>
            </>
          )}
          .
        </p>
        <div className="inv-eq">
          <Tex>{equacao}</Tex>
        </div>
        {n >= 2 && n !== Infinity && (
          <p className="secundario">
            Há objetos diferentes com a mesma imagem: <Tex>{`f(${fmtTex(sol === 'todas' ? 0 : sol[0])}) ${relTex(sol === 'todas' ? 0 : sol[0], sol === 'todas' ? 1 : sol[1], k)} f(${fmtTex(sol === 'todas' ? 1 : sol[1])}) ${relTex(sol === 'todas' ? 0 : sol[0], sol === 'todas' ? 1 : sol[1], k)} ${fmtTex(k)}`}</Tex>.
          </p>
        )}
        {n === Infinity && <p className="secundario">A função é constante: todos os objetos têm a mesma imagem.</p>}
        <div className="linha-btns" style={{ marginTop: 10 }}>
          <button className="btn primario" aria-expanded={veredicto} onClick={() => setVeredicto(v => !v)}>
            {veredicto ? 'Esconder veredicto' : 'Ver veredicto'}
          </button>
        </div>
        {veredicto &&
          (fn.invertivel ? (
            <Estado ok>
              <strong>f é invertível.</strong> Qualquer reta horizontal corta o gráfico no máximo uma vez: cada valor do contradomínio é imagem de um só objeto.
            </Estado>
          ) : (
            <Estado ok={false}>
              <strong>f não é invertível.</strong> Basta uma reta horizontal que corte o gráfico em dois pontos. Por exemplo,{' '}
              <Tex>{`f(${fmtTex(fn.testemunha![0])}) = f(${fmtTex(fn.testemunha![1])}) = ${fmtTex(fn.f(fn.testemunha![0]))}`}</Tex>.
            </Estado>
          ))}
        <p className="inv-nota">
          <strong>Formulação algébrica.</strong> <Tex>f</Tex> é invertível quando, para quaisquer <Tex>{'x_1, x_2 \\in D_f'}</Tex>,{' '}
          <Tex>{'f(x_1) = f(x_2) \\Rightarrow x_1 = x_2'}</Tex>.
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
                  Escolhe <Tex>{'f(x) = x^2'}</Tex> e arrasta a reta até <Tex>{'y = 4'}</Tex>. Em quantos pontos corta o gráfico?
                </p>
              ),
              opcoes: ['Em nenhum', 'Em 1', 'Em 2'],
              correta: 2,
              conclusao: (
                <p>
                  Em dois: <Tex>{'f(-2) = f(2) = 4'}</Tex>. Dois objetos diferentes têm a mesma imagem, por isso não há forma de "voltar atrás" a partir de 4:{' '}
                  <Tex>{'x^2'}</Tex> não é invertível em <Tex>{'\\mathbb{R}'}</Tex>.
                </p>
              ),
            },
            {
              pergunta: (
                <p>
                  Com <Tex>{'f(x) = (x-1)^2 + 1'}</Tex> e a reta <Tex>{'y = 1'}</Tex> há um só ponto de interseção. Podes concluir que <Tex>f</Tex> é invertível?
                </p>
              ),
              opcoes: ['Sim, porque a reta corta uma só vez', 'Não: é preciso que todas as retas horizontais cortem no máximo uma vez'],
              correta: 1,
              conclusao: <p>Não. Uma única reta não chega: o teste olha para todas as alturas. Com y = 2 já há dois pontos de interseção.</p>,
            },
            {
              pergunta: (
                <p>
                  Experimenta <Tex>{'x^3'}</Tex>, <Tex>{'\\sqrt{x}'}</Tex>, <Tex>{'\\tfrac{1}{x}'}</Tex> e <Tex>{'2^x'}</Tex>. O que têm em comum?
                </p>
              ),
              conclusao: (
                <p>
                  Em todas, nenhuma reta horizontal corta o gráfico mais do que uma vez: são invertíveis. Algumas retas nem cortam (por exemplo y = −1 em{' '}
                  <Tex>{'2^x'}</Tex>): esses valores não pertencem ao contradomínio, o que não impede a função de ser invertível.
                </p>
              ),
            },
            {
              pergunta: (
                <p>
                  Em "A minha função", escolhe a família afim <Tex>{'f(x) = mx + b'}</Tex>. Para que valor de <Tex>m</Tex> deixa de ser invertível?
                </p>
              ),
              opcoes: ['m = 0', 'm = 1', 'm < 0'],
              correta: 0,
              conclusao: (
                <p>
                  Com <Tex>{'m = 0'}</Tex> a função é constante e a reta <Tex>{'y = b'}</Tex> coincide com o gráfico. Para <Tex>{'m \\neq 0'}</Tex> é sempre invertível e{' '}
                  <Tex>{'f^{-1}(x) = \\dfrac{x-b}{m}'}</Tex>.
                </p>
              ),
            },
          ]}
        />
        <DesafioMisterio />
      </div>
    </>
  )
}

// ---------- desafio: função mistério ----------

const MISTERIO: { f: Fn; invertivel: boolean }[] = [
  { f: x => 0.25 * x ** 3 - 1.5 * x, invertivel: false },
  { f: x => 0.15 * x ** 3 + 0.5 * x - 1, invertivel: true },
  { f: x => 3 - 0.5 * (x - 1) ** 2, invertivel: false },
  { f: x => Math.pow(2, -x) - 1, invertivel: true },
  { f: x => (x === 1 ? NaN : 1 / (x - 1) + 1), invertivel: true },
  { f: x => Math.abs(x - 1) - 2, invertivel: false },
  { f: x => 2 * Math.cbrt(x), invertivel: true },
  { f: x => 4 / (x * x + 1) - 1, invertivel: false },
  { f: x => (x >= -2 ? Math.sqrt(x + 2) - 1 : NaN), invertivel: true },
  { f: x => 0.1 * x ** 4 - x ** 2 + 2, invertivel: false },
]
const VISTA_D = { xMin: -5, xMax: 5, yMin: -4, yMax: 5 }

function DesafioMisterio() {
  const [i, setI] = useState(0)
  const [k, setK] = useState(4)
  const [resp, setResp] = useState<'sim' | 'nao' | null>(null)
  const m = MISTERIO[i]
  const pts = useMemo(() => raizes(x => m.f(x) - k, VISTA_D.xMin, VISTA_D.xMax, 1200), [m, k])
  const novo = () => {
    let j = i
    while (j === i) j = Math.floor(Math.random() * MISTERIO.length)
    setI(j)
    setK(4)
    setResp(null)
  }
  return (
    <Desafio
      titulo="Desafio: a função mistério"
      onNovo={novo}
      verificar={() => {
        if (resp === null) return { ok: false, dica: 'Escolhe primeiro uma das opções.' }
        if (resp === 'sim')
          return m.invertivel
            ? { ok: true, dica: 'Nenhuma reta horizontal corta este gráfico mais do que uma vez.' }
            : { ok: false, dica: 'Arrasta a reta: há alturas em que corta o gráfico em mais do que um ponto.' }
        if (!m.invertivel) {
          return pts.length >= 2
            ? { ok: true, dica: `A reta y = ${fmt(k)} corta o gráfico em ${pts.length} pontos: objetos diferentes com a mesma imagem.` }
            : { ok: false, dica: 'Tens razão, mas prova-o: arrasta a reta até cortar o gráfico em dois ou mais pontos e volta a verificar.' }
        }
        return { ok: false, dica: 'Experimenta várias alturas da reta. Consegues alguma que corte o gráfico duas vezes?' }
      }}
    >
      <p>
        Esta função não tem expressão à vista. Decide se é invertível. Se disseres que não, <strong>prova-o</strong> com uma reta horizontal que corte o gráfico em
        dois ou mais pontos.
      </p>
      <Plot view={VISTA_D} altura={300} navegavel={false} ariaLabel="Gráfico da função mistério">
        <Curva f={m.f} cor="var(--roxo)" />
        <RetaH y={k} onChange={y => setK(arred(Math.max(VISTA_D.yMin, Math.min(VISTA_D.yMax, y))))} rotulo={`y = ${fmtTex(k)}`} />
        {pts.map((x, j) => (
          <Ponto key={j} x={x} y={k} cor={pts.length >= 2 ? 'var(--vermelho)' : 'var(--verde)'} r={6} />
        ))}
      </Plot>
      <div className="inv-familias" role="group" aria-label="Resposta" style={{ marginTop: 10 }}>
        <button aria-pressed={resp === 'sim'} onClick={() => setResp('sim')}>
          É invertível
        </button>
        <button aria-pressed={resp === 'nao'} onClick={() => setResp('nao')}>
          Não é invertível
        </button>
      </div>
    </Desafio>
  )
}
