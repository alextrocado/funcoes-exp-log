import { useState } from 'react'
import { Plot } from '../../plot/Plot'
import { Assintota, Camada, Curva, PontoArrastavel, Rotulo } from '../../plot/primitives'
import { Cartao, Duas, Legenda } from '../../ui/Cartao'
import { Slider } from '../../ui/Slider'
import { Tex } from '../../ui/Tex'
import { Explora } from '../../ui/Explora'
import { Desafio } from '../../ui/Desafio'
import { fmt } from '../../math/format'
import { aproxE, casasCertas, fmtInteiro, lerNumero, menorN } from './matematica'

const VISTA = { xMin: -5, xMax: 105, yMin: 1.86, yMax: 2.86 }
const N_GRAF = 100
const N_MAX = 31536000
const curva = (x: number) => (x > 0 ? aproxE(x) : NaN)
const PONTOS: [number, number][] = Array.from({ length: N_GRAF }, (_, i) => [i + 1, aproxE(i + 1)])

const PERIODOS: [string, number][] = [
  ['Anual', 1],
  ['Semestral', 2],
  ['Trimestral', 4],
  ['Mensal', 12],
  ['Semanal', 52],
  ['Diária', 365],
  ['Horária', 8760],
  ['Ao minuto', 525600],
  ['Ao segundo', N_MAX],
]

const ALVOS = [2.6, 2.65, 2.7, 2.71]

/** Valor com as casas decimais certas de e destacadas. */
function Digitos({ v, casas = 10 }: { v: number; casas?: number }) {
  const c = casasCertas(v)
  const s = v.toFixed(casas).replace('.', ',')
  const corte = c === 0 ? 1 : 2 + Math.min(c, casas)
  return (
    <span>
      <span className="certo">{s.slice(0, corte)}</span>
      <span className="resto">{s.slice(corte)}</span>
    </span>
  )
}

export default function JuroE() {
  const [n, setN] = useState(1)
  const mudaN = (v: number) => setN(Math.min(N_MAX, Math.max(1, Math.round(v))))
  const C = aproxE(n)
  const certas = casasCertas(C)

  const [iAlvo, setIAlvo] = useState(2)
  const [resp, setResp] = useState('')
  const alvo = ALVOS[iAlvo]

  const grafico = (
    <>
      <Plot view={VISTA} altura={460} rotulosEixos={{ x: 'n', y: 'C' }} ariaLabel="Valores de (1 + 1/n) elevado a n">
        <Assintota h={Math.E} rotulo="y=e" />
        <Curva f={curva} espessura={2} opacidade={0.3} />
        <Camada>
          {({ toPx }) =>
            PONTOS.map(([x, y]) => {
              const [u, v] = toPx(x, y)
              return <circle key={x} cx={u} cy={v} r={3.4} fill="var(--azul)" />
            })
          }
        </Camada>
        {n <= N_GRAF && (
          <PontoArrastavel
            x={n}
            y={C}
            onChange={nx => mudaN(nx)}
            restringir={nx => {
              const k = Math.min(N_GRAF, Math.max(1, Math.round(nx)))
              return [k, aproxE(k)]
            }}
            rotulo={`C(${n})`}
            rdy={18}
            ariaLabel="Número de capitalizações n"
          />
        )}
        {n > N_GRAF && <Rotulo x={VISTA.xMax} y={Math.E} tex={`n=${fmtInteiro(n).replace(/\u00A0/g, '\\,')}\\ \\text{(fora do gráfico)}`} cor="var(--laranja)" dx={-12} dy={22} ancora="fim" />}
      </Plot>
      <Legenda
        itens={[
          ['var(--azul)', <>pontos <Tex>{'\\left(n,\\ \\left(1+\\frac1n\\right)^n\\right)'}</Tex>, para <Tex>{'n=1,\\dots,100'}</Tex></>],
          ['var(--vermelho)', <>assíntota <Tex>{'y=e'}</Tex></>],
          ['var(--laranja)', 'o teu n (arrasta)'],
        ]}
      />
    </>
  )

  const lateral = (
    <>
      <Cartao titulo="1 € a 100 % ao ano">
        <p style={{ marginTop: 0 }}>
          Depositas 1 € a uma taxa de juro anual nominal de 100 %. Se os juros forem capitalizados <Tex>{'n'}</Tex> vezes por ano (cada vez rendem <Tex>{'\\frac{100\\,\\%}{n}'}</Tex>), ao fim de um ano tens
        </p>
        <Tex bloco>{'C(n)=\\left(1+\\frac{1}{n}\\right)^{n}\\ \\text{euros.}'}</Tex>
        <Slider rotulo="n" valor={Math.log10(n)} min={0} max={Math.log10(N_MAX)} passo={0.01} onChange={t => mudaN(Math.pow(10, t))} formato={() => fmtInteiro(n)} />
        <div className="ne-ajuste" role="group" aria-label="Ajuste fino de n">
          <button className="btn" onClick={() => mudaN(n - 10)}>−10</button>
          <button className="btn" onClick={() => mudaN(n - 1)}>−1</button>
          <button className="btn" onClick={() => mudaN(n + 1)}>+1</button>
          <button className="btn" onClick={() => mudaN(n + 10)}>+10</button>
        </div>
        <div className="ne-valor" aria-live="polite">
          <Tex>{`C(${fmtInteiro(n).replace(/\u00A0/g, '\\,')})=`}</Tex> <Digitos v={C} />
        </div>
        <p style={{ margin: '0 0 4px', color: 'var(--muted)' }}>
          {certas === 0 ? 'Ainda nenhuma casa decimal de e está certa.' : `${certas} ${certas === 1 ? 'casa decimal certa' : 'casas decimais certas'} de e (a verde).`}
          <br />
          <Tex>{'e=2{,}718\\,281\\,828\\,4\\ldots'}</Tex>
        </p>
      </Cartao>
      <Cartao titulo="Capitalizações num ano">
        <table className="ne-tabela">
          <thead>
            <tr>
              <th>Capitalização</th>
              <th>n</th>
              <th>C(n) em €</th>
            </tr>
          </thead>
          <tbody>
            {PERIODOS.map(([nome, k]) => (
              <tr key={k} className={k === n ? 'atual' : undefined}>
                <td>
                  <button onClick={() => setN(k)}>{nome}</button>
                </td>
                <td>{fmtInteiro(k)}</td>
                <td>{fmt(aproxE(k), 6)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Cartao>
    </>
  )

  return (
    <>
      <Duas grafico={grafico} lateral={lateral} />
      <div className="ne-baixo">
        <div className="pilha">
          <Explora
            perguntas={[
              {
                pergunta: <p>Aumenta n (arrasta o ponto laranja, usa o cursor ou escolhe uma linha da tabela). O que acontece a C(n)?</p>,
                opcoes: [<>Cresce sem limite: com capitalizações suficientes, ficava-se rico.</>, <>Cresce, mas aproxima-se de um valor entre 2 e 3.</>, <>Diminui.</>],
                correta: 1,
                conclusao: (
                  <p>
                    <Tex>{'C(n)'}</Tex> é crescente mas nunca chega a <Tex>{'e\\approx2{,}71828'}</Tex>: a reta <Tex>{'y=e'}</Tex> é assíntota. Escreve-se <Tex>{'\\left(1+\\frac1n\\right)^n\\to e'}</Tex> quando <Tex>{'n\\to+\\infty'}</Tex>. Foi assim que o
                    número apareceu pela primeira vez, a Jacob Bernoulli, em 1683.
                  </p>
                ),
              },
              {
                pergunta: <p>Passar da capitalização diária para a capitalização ao segundo faz ganhar, num ano, mais quanto?</p>,
                opcoes: [<>Menos de 1 cêntimo.</>, <>Cerca de 10 cêntimos.</>, <>Cerca de 1 euro.</>],
                correta: 0,
                conclusao: (
                  <p>
                    <Tex>{'C(365)\\approx2{,}7146'}</Tex> e <Tex>{'C(31\\,536\\,000)\\approx2{,}7183'}</Tex>: a diferença é de cerca de 0,4 cêntimos. A aproximação a <Tex>{'e'}</Tex> é cada vez mais lenta. No limite (capitalização contínua) 1 € passa a{' '}
                    <Tex>{'e'}</Tex> euros. Com uma taxa <Tex>{'r'}</Tex> e ao fim de <Tex>{'t'}</Tex> anos, <Tex>{'C_0\\left(1+\\frac rn\\right)^{nt}\\to C_0\\,e^{rt}'}</Tex> — o modelo do juro contínuo do módulo Modelação.
                  </p>
                ),
              },
            ]}
          />
        </div>
        <div className="pilha">
          <Desafio
            titulo="Desafio — Quantas capitalizações?"
            onNovo={() => {
              setIAlvo((iAlvo + 1) % ALVOS.length)
              setResp('')
            }}
            verificar={() => {
              const v = lerNumero(resp)
              if (!Number.isInteger(v) || v < 1) return { ok: false, dica: 'Escreve um número natural.' }
              const certo = menorN(alvo)
              if (v === certo) return { ok: true, dica: `Com n = ${fmtInteiro(v)} tens ${fmt(aproxE(v), 5)} €; com n = ${fmtInteiro(v - 1)} ainda só tinhas ${fmt(aproxE(v - 1), 5)} €.` }
              if (aproxE(v) < alvo) return { ok: false, dica: `Com n = ${fmtInteiro(v)} só tens ${fmt(aproxE(v), 5)} €. Precisas de mais capitalizações.` }
              return { ok: false, dica: `Com n = ${fmtInteiro(v)} já passas de ${fmt(alvo, 2)} €, mas há um n menor que também serve.` }
            }}
          >
            <p>
              Qual é o <b>menor</b> número de capitalizações por ano, <Tex>{'n'}</Tex>, para que 1 € passe a valer pelo menos <b>{fmt(alvo, 2)} €</b> ao fim de um ano? Usa os botões ±1.
            </p>
            <input className="ne-input" inputMode="numeric" aria-label="Valor de n" placeholder="n" value={resp} onChange={e => setResp(e.target.value)} />
          </Desafio>
        </div>
      </div>
    </>
  )
}
