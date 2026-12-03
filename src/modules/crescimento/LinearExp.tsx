import { useMemo, useState } from 'react'
import { Plot } from '../../plot/Plot'
import type { Janela } from '../../plot/Plot'
import { Cartao, Duas } from '../../ui/Cartao'
import { Slider } from '../../ui/Slider'
import { Tex } from '../../ui/Tex'
import { Explora } from '../../ui/Explora'
import { Desafio } from '../../ui/Desafio'
import { fmt, fmtTex } from '../../math/format'
import { Degraus } from './Degraus'
import { desafioCorrida, lerNumero, primeiroUltrapassa } from './modelo'
import { Campo } from './Campo'

function janela(N: number, ...series: number[][]): Janela {
  const todos = series.flat().filter(Number.isFinite)
  const lo = Math.min(0, ...todos)
  const hi = Math.max(1, ...todos)
  const pad = (hi - lo) * 0.12
  return { xMin: -0.7, xMax: N + 0.7, yMin: lo - (lo < 0 ? pad : pad * 0.5), yMax: hi + pad }
}

const sinal = (k: number) => (k < 0 ? `-${fmtTex(-k)}` : `+${fmtTex(k)}`)

export default function LinearExp() {
  const [L0, setL0] = useState(2)
  const [k, setK] = useState(6)
  const [E0, setE0] = useState(2)
  const [a, setA] = useState(2)
  const [N, setN] = useState(8)
  const [mesma, setMesma] = useState(true)
  const [seed, setSeed] = useState(() => 1 + Math.floor(Math.random() * 1e6))
  const [resposta, setResposta] = useState('')
  const desafio = useMemo(() => desafioCorrida(seed), [seed])

  const ns = useMemo(() => Array.from({ length: N + 1 }, (_, i) => i), [N])
  const L = ns.map(n => L0 + k * n)
  const E = ns.map(n => E0 * Math.pow(a, n))
  const vComum = janela(N, L, E)
  const vL = mesma ? vComum : janela(N, L)
  const vE = mesma ? vComum : janela(N, E)
  const passa = primeiroUltrapassa(L0, k, E0, a)

  const grafico = (
    <>
      <Cartao titulo="Lado a lado">
        <div className="cr-lado">
          <div>
            <h3>
              <span className="pastilha" style={{ background: 'var(--roxo)' }}>linear</span>
              soma-se sempre <Tex>{`k = ${fmtTex(k)}`}</Tex>
            </h3>
            <Plot view={vL} altura={320} rotulosEixos={{ x: 'n', y: 'L(n)' }} ariaLabel="Sequência linear">
              <Degraus xs={ns} ys={L} cor="var(--roxo)" rotulo={() => sinal(k)} />
            </Plot>
          </div>
          <div>
            <h3>
              <span className="pastilha" style={{ background: 'var(--azul)' }}>exponencial</span>
              multiplica-se sempre por <Tex>{`a = ${fmtTex(a, 1)}`}</Tex>
            </h3>
            <Plot view={vE} altura={320} rotulosEixos={{ x: 'n', y: 'E(n)' }} ariaLabel="Sequência exponencial">
              <Degraus xs={ns} ys={E} cor="var(--azul)" rotulo={() => `\\times ${fmtTex(a, 1)}`} />
            </Plot>
          </div>
        </div>
        <label className="cr-check">
          <input type="checkbox" checked={mesma} onChange={e => setMesma(e.target.checked)} />
          Mesma escala nos dois gráficos
        </label>
      </Cartao>
      <Cartao titulo="Diferenças e razões">
        <div className="cr-rolar">
          <table className="cr-tabela">
            <thead>
              <tr>
                <th>n</th>
                <th><Tex>{'L(n)'}</Tex></th>
                <th><Tex>{'L(n+1)-L(n)'}</Tex></th>
                <th><Tex>{'E(n)'}</Tex></th>
                <th><Tex>{'E(n+1)\\div E(n)'}</Tex></th>
              </tr>
            </thead>
            <tbody>
              {ns.map(n => (
                <tr key={n} className={passa === n ? 'atual' : undefined}>
                  <td>{n}</td>
                  <td>{fmt(L[n], 2)}</td>
                  <td className="soma">{n < N ? fmt(L[n + 1] - L[n], 2) : ''}</td>
                  <td>{fmt(E[n], 2)}</td>
                  <td className="mult">{n < N ? fmt(E[n + 1] / E[n], 2) : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="cr-nota">
          {passa === null
            ? 'Com estes valores, a sequência exponencial nunca passa à frente da linear.'
            : passa === 0
              ? 'A sequência exponencial já começa à frente da linear.'
              : passa <= N
                ? `A exponencial passa à frente da linear pela primeira vez em n = ${passa} (linha destacada).`
                : `A exponencial só passa à frente da linear em n = ${passa}: aumenta o número de termos para ver.`}
        </p>
      </Cartao>
    </>
  )

  const lateral = (
    <>
      <Cartao titulo="Parâmetros">
        <Tex bloco>{`L(n) = ${fmtTex(L0)} ${sinal(k)}\\,n \\qquad E(n) = ${fmtTex(E0)}\\times ${fmtTex(a, 1)}^{\\,n}`}</Tex>
        <Slider rotulo="L(0)" valor={L0} min={0} max={100} passo={1} onChange={setL0} />
        <Slider rotulo="k \text{ (soma)}" valor={k} min={-20} max={50} passo={1} onChange={setK} />
        <Slider rotulo="E(0)" valor={E0} min={1} max={50} passo={1} onChange={setE0} />
        <Slider rotulo="a \text{ (fator)}" valor={a} min={0.1} max={3} passo={0.1} evitar={[1]} onChange={setA} />
        <Slider rotulo="\text{número de passos}" valor={N} min={3} max={12} passo={1} onChange={setN} />
        {a < 1 && <p className="cr-nota">Com 0 &lt; a &lt; 1, a sequência exponencial é decrescente.</p>}
      </Cartao>
      <Explora
        perguntas={[
          {
            pergunta: <p>Observa as setas e a tabela. O que é constante em cada caso?</p>,
            opcoes: ['Linear: as diferenças. Exponencial: as razões.', 'Linear: as razões. Exponencial: as diferenças.', 'Nos dois casos, as diferenças.'],
            correta: 0,
            conclusao: (
              <p>
                Numa variação <strong>linear</strong> soma-se sempre o mesmo (<Tex>{'+k'}</Tex>): as diferenças são constantes. Numa variação{' '}
                <strong>exponencial</strong> multiplica-se sempre pelo mesmo (<Tex>{'\\times a'}</Tex>): as razões são constantes e as diferenças crescem.
              </p>
            ),
          },
          {
            pergunta: (
              <p>
                Põe <Tex>{'L(0) = 100'}</Tex>, <Tex>{'k = 50'}</Tex>, <Tex>{'E(0) = 1'}</Tex>, <Tex>{'a = 2'}</Tex> e 12 passos. A exponencial, que começa muito atrás,
                chega a passar à frente?
              </p>
            ),
            opcoes: ['Não: a linear começa muito à frente.', 'Sim, a partir de certo n.', 'Só se k for negativo.'],
            correta: 1,
            conclusao: (
              <p>
                Em <Tex>{'n = 10'}</Tex>: <Tex>{'L(10) = 600'}</Tex> e <Tex>{'E(10) = 1024'}</Tex>. Com <Tex>{'a > 1'}</Tex>, a exponencial acaba sempre por passar à
                frente de qualquer sequência linear, por maior que seja a vantagem inicial.
              </p>
            ),
          },
          {
            pergunta: (
              <p>
                Escolhe <Tex>{'a = 0{,}5'}</Tex>. O que acontece aos degraus da sequência exponencial?
              </p>
            ),
            opcoes: ['Descem sempre a mesma quantidade.', 'Descem cada vez menos e os termos nunca chegam a 0.', 'Chegam a 0 ao fim de alguns passos.'],
            correta: 1,
            conclusao: (
              <p>
                Com <Tex>{'0 < a < 1'}</Tex> há <strong>decrescimento exponencial</strong>: cada termo é metade do anterior, por isso as descidas são cada vez menores e os
                termos aproximam-se de 0 sem nunca o atingir.
              </p>
            ),
          },
          {
            pergunta: (
              <p>
                Compara agora um decrescimento linear (<Tex>{'k < 0'}</Tex>) com o decrescimento exponencial (<Tex>{'0 < a < 1'}</Tex>). Qual deles chega a valores
                negativos? Escreve a tua conjetura.
              </p>
            ),
            conclusao: (
              <p>
                Subtrair sempre a mesma quantidade acaba por dar valores negativos. Multiplicar por <Tex>{'a\\in\\,]0,1['}</Tex> dá sempre valores positivos: o
                decrescimento exponencial nunca chega a 0.
              </p>
            ),
          },
        ]}
      />
      <Desafio
        titulo="Desafio: qual cresce mais depressa?"
        onNovo={() => {
          setSeed(s => s + 1)
          setResposta('')
        }}
        verificar={() => {
          const n = lerNumero(resposta)
          const Ld = (m: number) => desafio.L0 + desafio.k * m
          const Ed = (m: number) => desafio.E0 * desafio.a ** m
          if (!Number.isInteger(n) || n < 0) return { ok: false, dica: 'Escreve um número inteiro de meses.' }
          if (n === desafio.resposta) return { ok: true, dica: `Ao fim de ${n} meses: A tem ${fmt(Ld(n))} mil e B tem ${fmt(Ed(n))} mil.` }
          if (n < desafio.resposta) return { ok: false, dica: `Ao fim de ${n} meses, B tem ${fmt(Ed(n))} mil e A ainda tem ${fmt(Ld(n))} mil.` }
          return { ok: false, dica: `Ao fim de ${n - 1} meses, B (${fmt(Ed(n - 1))} mil) já tinha passado A (${fmt(Ld(n - 1))} mil). Procura o primeiro mês.` }
        }}
      >
        <p style={{ marginTop: 0 }}>
          A app A tem <strong>{desafio.L0} mil</strong> utilizadores e ganha <strong>{desafio.k} mil</strong> por mês. A app B tem <strong>{desafio.E0} mil</strong> e o
          número de utilizadores é multiplicado por <strong>{fmt(desafio.a, 1)}</strong> todos os meses. Ao fim de quantos meses B passa a ter mais utilizadores do que A?
        </p>
        <p className="cr-nota">Traduz o enunciado: identifica L(0), k, E(0) e a, põe esses valores nos controlos e usa a tabela.</p>
        <Campo rotulo="Resposta:" valor={resposta} onChange={setResposta} unidade="meses" />
      </Desafio>
    </>
  )

  return <Duas grafico={grafico} lateral={lateral} />
}
