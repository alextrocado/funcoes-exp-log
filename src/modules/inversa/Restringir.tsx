import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { fmt, fmtTex } from '../../math/format'
import { Plot } from '../../plot/Plot'
import { Curva, Ponto, PontoArrastavel, RetaH, Rotulo } from '../../plot/primitives'
import { Cartao, Duas, Legenda, Propriedades } from '../../ui/Cartao'
import { Desafio } from '../../ui/Desafio'
import { Explora } from '../../ui/Explora'
import { Tex } from '../../ui/Tex'
import { Banda, Bissetriz, Estado } from './comum'
import { intervaloTex } from './conjuntos'
import type { Intervalo } from './conjuntos'
import type { Quad, Restricao } from './restricao'
import { avaliar, contem, contradominioRestrito, inversaRestrita, inversaTex, invertivelEm, quadTex, ramo } from './restricao'

type IdQuad = 'x2' | 'q1' | 'q2'
const QUADS: Record<IdQuad, Quad> = {
  x2: { A: 1, h: 0, d: 0 },
  q1: { A: 1, h: 1, d: 1 },
  q2: { A: -1, h: 0, d: 4 },
}
const VISTA = { xMin: -5, xMax: 7, yMin: -3, yMax: 7 }
const LIM = 5

export function Restringir() {
  const [qid, setQid] = useState<IdQuad>('x2')
  const [a, setA] = useState(-2)
  const [b, setB] = useState(2)
  const [aInf, setAInf] = useState(false)
  const [bInf, setBInf] = useState(false)
  const [verInv, setVerInv] = useState(true)
  const [desafio, setDesafio] = useState<{ qid: IdQuad; x0: number }>({ qid: 'q1', x0: 3 })
  const q = QUADS[qid]
  const f = useCallback((x: number) => avaliar(q, x), [q])
  const I: Restricao = { a: aInf ? -Infinity : a, b: bInf ? Infinity : b }
  const inv = invertivelEm(q, I)
  const r = ramo(q, I)
  const cd = contradominioRestrito(q, I)
  const finv = useMemo(() => (r ? inversaRestrita(q, r) : null), [q, r])
  const IInt: Intervalo = { lo: I.a, hi: I.b, loF: true, hiF: true }

  /** arredonda a 0,1 e "cola" ao vértice */
  const ajusta = (x: number) => {
    const v = Math.round(x * 10) / 10
    return Math.abs(v - q.h) < 0.15 ? q.h : v
  }

  // contraexemplo quando não é invertível: dois pontos simétricos em relação ao eixo da parábola
  const delta = inv ? 0 : Math.min(1.5, q.h - I.a, I.b - q.h) * 0.8
  const yContra = f(q.h + delta)

  const escolhe = (id: IdQuad) => {
    setQid(id)
    setA(QUADS[id].h - 2)
    setB(QUADS[id].h + 2)
    setAInf(false)
    setBInf(false)
  }

  const grafico = (
    <>
      <Plot view={VISTA} altura={470} mesmaEscala ariaLabel="Gráfico da função quadrática com intervalo de restrição arrastável">
        {inv && verInv && <Bissetriz />}
        <Curva f={f} opacidade={0.3} tracejado espessura={2} />
        <Banda conjunto={[IInt]} eixo="x" cor="var(--laranja)" />
        <Curva f={f} dominio={[I.a, I.b]} espessura={3.5} />
        {inv && verInv && finv && (
          <>
            <Curva f={finv} dominio={[cd.lo, cd.hi]} cor="var(--roxo)" espessura={3} />
            {Number.isFinite(cd.lo) && <Ponto x={cd.lo} y={finv(cd.lo)} cor="var(--roxo)" r={4.5} />}
            {Number.isFinite(cd.hi) && <Ponto x={cd.hi} y={finv(cd.hi)} cor="var(--roxo)" r={4.5} />}
          </>
        )}
        {!inv && (
          <>
            <RetaH y={yContra} cor="var(--vermelho)" tracejado espessura={2} />
            <Ponto x={q.h - delta} y={yContra} cor="var(--vermelho)" r={6} />
            <Ponto x={q.h + delta} y={yContra} cor="var(--vermelho)" r={6} />
          </>
        )}
        <Ponto x={q.h} y={q.d} r={4} cor="var(--azul)" rotulo="V" rdx={8} rdy={q.A > 0 ? 16 : -16} />
        {desafio.qid === qid && (
          <>
            <Ponto x={desafio.x0} y={0} r={5} cor="var(--verde)" />
            <Rotulo x={desafio.x0} y={0} tex="x_0" cor="var(--verde)" dx={0} dy={22} ancora="meio" />
          </>
        )}
        {!aInf && (
          <PontoArrastavel
            x={a}
            y={f(a)}
            ariaLabel="Extremo esquerdo do intervalo"
            restringir={x => {
              const nx = Math.max(-LIM, Math.min(ajusta(x), bInf ? LIM : b - 0.5))
              return [nx, f(nx)]
            }}
            onChange={x => setA(x)}
          />
        )}
        {!bInf && (
          <PontoArrastavel
            x={b}
            y={f(b)}
            ariaLabel="Extremo direito do intervalo"
            restringir={x => {
              const nx = Math.min(LIM + 2, Math.max(ajusta(x), aInf ? -LIM : a + 0.5))
              return [nx, f(nx)]
            }}
            onChange={x => setB(x)}
          />
        )}
      </Plot>
      <Legenda
        itens={[
          ['var(--azul)', <>gráfico de <Tex>{`f(x) = ${quadTex(q)}`}</Tex> restrita a I</>],
          ['var(--laranja)', 'intervalo I (arrasta os extremos)'],
          ...(inv && verInv ? ([['var(--roxo)', <>gráfico de <Tex>{'f^{-1}'}</Tex></>]] as [string, ReactNode][]) : []),
          ...(!inv ? ([['var(--vermelho)', 'dois objetos com a mesma imagem']] as [string, ReactNode][]) : []),
        ]}
      />
    </>
  )

  const lateral = (
    <>
      <Cartao titulo="Função">
        <div className="inv-galeria" role="group" aria-label="Escolhe a função quadrática">
          {(Object.keys(QUADS) as IdQuad[]).map(k => (
            <button key={k} aria-pressed={qid === k} onClick={() => escolhe(k)}>
              <Tex>{quadTex(QUADS[k])}</Tex>
            </button>
          ))}
        </div>
        <p className="secundario" style={{ marginBottom: 0 }}>
          Em <Tex>{'\\mathbb{R}'}</Tex> nenhuma é invertível. Restringe o domínio a um intervalo <Tex>I</Tex> onde passe a ser.
        </p>
      </Cartao>
      <Cartao titulo="Restrição do domínio">
        <p className="inv-grande" style={{ marginTop: 0 }}>
          <Tex>{`I = ${intervaloTex(IInt)}`}</Tex>
        </p>
        <div className="inv-checks">
          <label>
            <input type="checkbox" checked={aInf} onChange={e => setAInf(e.target.checked)} /> prolongar até <Tex>{'-\\infty'}</Tex>
          </label>
          <label>
            <input type="checkbox" checked={bInf} onChange={e => setBInf(e.target.checked)} /> prolongar até <Tex>{'+\\infty'}</Tex>
          </label>
        </div>
        {inv ? (
          <Estado ok>
            <strong>Em I, f é invertível:</strong> o vértice (x = {fmt(q.h)}) não está no interior de I, por isso f é {(r === 'direito') === (q.A > 0) ? 'crescente' : 'decrescente'} em I.
          </Estado>
        ) : (
          <Estado ok={false}>
            <strong>Em I, f não é invertível:</strong> o vértice (x = {fmt(q.h)}) está no interior de I. Por exemplo,{' '}
            <Tex>{`f(${fmtTex(q.h - delta)}) = f(${fmtTex(q.h + delta)})`}</Tex>.
          </Estado>
        )}
        <Propriedades
          linhas={[
            [<>Domínio da restrição</>, <Tex>{intervaloTex(IInt)}</Tex>],
            [<>Contradomínio</>, <Tex>{intervaloTex(cd)}</Tex>],
            [<Tex>{'f^{-1}(x)'}</Tex>, inv && r ? <Tex>{inversaTex(q, r)}</Tex> : <span className="inv-muted">não existe</span>],
            [<Tex>{'D_{f^{-1}}'}</Tex>, inv ? <Tex>{intervaloTex(cd)}</Tex> : <span className="inv-muted">—</span>],
          ]}
        />
        <label className="inv-checks" style={{ marginTop: 10 }}>
          <span>
            <input type="checkbox" checked={verInv} onChange={e => setVerInv(e.target.checked)} /> mostrar o gráfico de <Tex>{'f^{-1}'}</Tex>
          </span>
        </label>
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
                  Com <Tex>{'f(x) = x^2'}</Tex>, em qual destes intervalos é <Tex>f</Tex> invertível?
                </p>
              ),
              opcoes: [<Tex key="a">{'[-2,\\,2]'}</Tex>, <Tex key="b">{'[-1,\\,3]'}</Tex>, <Tex key="c">{'[1,\\,3]'}</Tex>],
              correta: 2,
              conclusao: (
                <p>
                  Em <Tex>{'[1,\\,3]'}</Tex>. A quadrática é invertível em qualquer intervalo que não tenha o vértice no interior: aí é sempre crescente ou sempre
                  decrescente.
                </p>
              ),
            },
            {
              pergunta: (
                <p>
                  Restringe <Tex>{'f(x) = x^2'}</Tex> a <Tex>{'[0,\\,+\\infty['}</Tex> (arrasta o extremo esquerdo para 0 e prolonga até <Tex>{'+\\infty'}</Tex>). Qual é a
                  inversa?
                </p>
              ),
              opcoes: [<Tex key="a">{'\\sqrt{x}'}</Tex>, <Tex key="b">{'-\\sqrt{x}'}</Tex>, <Tex key="c">{'\\tfrac{1}{x^2}'}</Tex>],
              correta: 0,
              conclusao: (
                <p>
                  <Tex>{'f^{-1}(x) = \\sqrt{x}'}</Tex>, com <Tex>{'D_{f^{-1}} = \\mathbb{R}_0^+'}</Tex>. A raiz quadrada é a inversa do quadrado, desde que se fique com
                  a parte do gráfico onde <Tex>{'x \\geq 0'}</Tex>.
                </p>
              ),
            },
            {
              pergunta: (
                <p>
                  E se restringires <Tex>{'x^2'}</Tex> a <Tex>{'\\left]-\\infty,\\,0\\right]'}</Tex>?
                </p>
              ),
              opcoes: [<Tex key="a">{'\\sqrt{x}'}</Tex>, <Tex key="b">{'-\\sqrt{x}'}</Tex>, <Tex key="c">{'\\sqrt{-x}'}</Tex>],
              correta: 1,
              conclusao: (
                <p>
                  <Tex>{'f^{-1}(x) = -\\sqrt{x}'}</Tex>: os objetos são negativos, por isso a inversa devolve valores negativos. O domínio da inversa continua a ser o
                  contradomínio da restrição, <Tex>{'\\mathbb{R}_0^+'}</Tex>.
                </p>
              ),
            },
          ]}
        />
        <Desafio
          titulo="Desafio: o maior intervalo"
          onNovo={() => {
            const ids = Object.keys(QUADS) as IdQuad[]
            const nq = ids[Math.floor(Math.random() * ids.length)]
            const h = QUADS[nq].h
            const cands = [-3, -2, -1, 1, 2, 3, 4].filter(x => Math.abs(x - h) >= 1 && x <= LIM && x !== desafio.x0)
            setDesafio({ qid: nq, x0: cands[Math.floor(Math.random() * cands.length)] })
          }}
          verificar={() => {
            const alvo = QUADS[desafio.qid]
            if (qid !== desafio.qid) return { ok: false, dica: 'Escolhe primeiro a função indicada no enunciado.' }
            if (!contem(I, desafio.x0)) return { ok: false, dica: `O intervalo tem de conter x₀ = ${fmt(desafio.x0)}.` }
            if (!inv) return { ok: false, dica: 'Nesse intervalo f não é invertível: o vértice está no interior.' }
            const certo = desafio.x0 > alvo.h ? I.a === alvo.h && !Number.isFinite(I.b) : I.b === alvo.h && !Number.isFinite(I.a)
            if (!certo) return { ok: false, dica: 'f já é invertível aí, mas o intervalo ainda pode crescer. Até onde podes ir sem incluir o vértice no interior?' }
            return { ok: true, dica: `É ${desafio.x0 > alvo.h ? `[${fmt(alvo.h)}, +∞[` : `]−∞, ${fmt(alvo.h)}]`}: vai do vértice até ao infinito, do lado de x₀.` }
          }}
        >
          <p>
            Para <Tex>{`f(x) = ${quadTex(QUADS[desafio.qid])}`}</Tex>, encontra o <strong>maior</strong> intervalo que contém <Tex>{`x_0 = ${fmtTex(desafio.x0)}`}</Tex> (o
            ponto verde) e onde <Tex>f</Tex> é invertível. Ajusta o intervalo no gráfico e verifica.
          </p>
        </Desafio>
      </div>
    </>
  )
}
