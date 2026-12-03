import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Plot } from '../../plot/Plot'
import { Curva, PontoArrastavel, RetaH, Rotulo, Segmento } from '../../plot/primitives'
import { Cartao, Duas, Legenda } from '../../ui/Cartao'
import { Slider } from '../../ui/Slider'
import { Tex } from '../../ui/Tex'
import { Explora } from '../../ui/Explora'
import { Desafio } from '../../ui/Desafio'
import { fmt, fmtTex } from '../../math/format'
import { bacterias, desafioMilhao, escalaPontos, girassol, lerNumero, progenitores } from './modelo'
import { fmtInteiro, texInteiro } from './formato'
import { Campo } from './Campo'

const MAX_PONTOS = 512
const POS = girassol(MAX_PONTOS)
const PAIS = progenitores(POS)
const R_PRATO = Math.sqrt(MAX_PONTOS) + 1.6

/** Placa de Petri: cada ponto é uma bactéria (ou 2^k bactérias); as novas nascem junto da célula-mãe. */
function Petri({ P }: { P: number }) {
  const { k, pontos } = escalaPontos(P, MAX_PONTOS)
  const n = Math.min(MAX_PONTOS, pontos)
  return (
    <div>
      <svg className="cr-petri" viewBox={`${-R_PRATO - 1} ${-R_PRATO - 1} ${2 * R_PRATO + 2} ${2 * R_PRATO + 2}`} role="img" aria-label={`Placa de Petri com cerca de ${fmtInteiro(P)} bactérias`}>
        <circle className="prato" cx={0} cy={0} r={R_PRATO} />
        {POS.slice(0, n).map(([x, y], i) => {
          const [px, py] = POS[PAIS[i]]
          const estilo = { '--dx': `${(px - x).toFixed(2)}px`, '--dy': `${(py - y).toFixed(2)}px` } as CSSProperties
          return <circle key={i} className="celula nova" cx={x} cy={y} r={0.5} style={estilo} />
        })}
      </svg>
      <div className="cr-escala">
        {k === 0 ? 'Cada ponto é uma bactéria.' : <>Cada ponto representa <Tex>{`2^{${k}} = ${texInteiro(2 ** k)}`}</Tex> bactérias.</>}
      </div>
    </div>
  )
}

const expoente = (T: number) => (Math.abs(T - 1) < 1e-9 ? 't' : `t/${fmtTex(T)}`)

export default function Bacterias() {
  const [P0, setP0] = useState(10)
  const [T, setT] = useState(1)
  const [t, setTempo] = useState(0)
  const [aCorrer, setACorrer] = useState(false)
  const [seed, setSeed] = useState(() => 1 + Math.floor(Math.random() * 1e6))
  const [mostrarMilhao, setMostrarMilhao] = useState(false)
  const [resposta, setResposta] = useState('')
  const desafio = useMemo(() => desafioMilhao(seed), [seed])

  const P = useMemo(() => bacterias(P0, T), [P0, T])
  const Pt = P(t)

  // reprodução: 24 h em cerca de 10 s
  const ultimo = useRef(0)
  useEffect(() => {
    if (!aCorrer) return
    let id = 0
    ultimo.current = performance.now()
    const passo = (agora: number) => {
      const dt = (agora - ultimo.current) / 1000
      ultimo.current = agora
      setTempo(v => Math.min(24, v + dt * 2.4))
      id = requestAnimationFrame(passo)
    }
    id = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(id)
  }, [aCorrer])
  useEffect(() => {
    if (aCorrer && t >= 24) setACorrer(false)
  }, [aCorrer, t])

  const yMax = Math.max(P(24), mostrarMilhao ? 1.2e6 : 0) * 1.08
  const view = { xMin: -1, xMax: 25.5, yMin: -yMax * 0.06, yMax }
  const restringe = (x: number): [number, number] => {
    const tx = Math.min(24, Math.max(0, Math.round(x * 10) / 10))
    return [tx, P(tx)]
  }

  // tabela: últimas 8 horas completas até t
  const hAtual = Math.floor(t + 1e-9)
  const linhas: number[] = []
  for (let h = Math.max(0, hAtual - 7); h <= hAtual; h++) linhas.push(h)
  const fator = Math.pow(2, 1 / T)
  const expoenteInteiro = Number.isInteger(1 / T)

  const grafico = (
    <>
      <Plot view={view} altura={430} rotulosEixos={{ x: 't (h)', y: 'P' }} ariaLabel="Gráfico do número de bactérias em função do tempo">
        <Curva f={P} dominio={[0, 24]} />
        {mostrarMilhao && <RetaH y={1e6} cor="var(--rosa)" tracejado rotulo="10^6" />}
        <Segmento x1={t} y1={0} x2={t} y2={Pt} cor="var(--laranja)" tracejado />
        <PontoArrastavel x={t} y={Pt} restringir={restringe} onChange={x => setTempo(x)} ariaLabel="Instante t" />
        <Rotulo x={t} y={Pt} tex={`P(${fmtTex(t, 1)})\\approx ${texInteiro(Pt)}`} cor="var(--laranja)" ancora={t > 14 ? 'fim' : 'inicio'} dx={t > 14 ? -16 : 16} dy={-26} />
      </Plot>
      <Legenda
        itens={[
          ['var(--azul)', <Tex>{`P(t) = ${P0}\\times 2^{${expoente(T)}}`}</Tex>],
          ['var(--laranja)', 'instante t (arrasta)'],
          ...(mostrarMilhao ? [['var(--rosa)', '1 milhão de bactérias'] as [string, string]] : []),
        ]}
      />
      <div className="cr-par">
        <Cartao titulo="Placa de Petri">
          <Petri P={Pt} />
        </Cartao>
        <Cartao titulo="Tabela de hora a hora">
          <div className="cr-rolar">
            <table className="cr-tabela">
              <thead>
                <tr>
                  <th>t (h)</th>
                  <th>P(t)</th>
                  <th>
                    <Tex>{'P(t)\\div P(t-1)'}</Tex>
                  </th>
                </tr>
              </thead>
              <tbody>
                {linhas.map(h => (
                  <tr key={h} className={h === hAtual ? 'atual' : undefined}>
                    <td>{h}</td>
                    <td>{fmtInteiro(P(h))}</td>
                    <td className={h > 0 ? 'cte' : undefined}>{h > 0 ? fmt(fator, 3) : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="cr-nota">
            De hora a hora, multiplica-se sempre por <Tex>{expoenteInteiro ? `2^{${fmtTex(1 / T, 0)}} = ${fmtTex(fator, 0)}` : `2^{1/${fmtTex(T)}}\\approx ${fmtTex(fator, 3)}`}</Tex>.
          </p>
        </Cartao>
      </div>
    </>
  )

  const lateral = (
    <>
      <Cartao titulo="Colónia de bactérias">
        <p style={{ marginTop: 0 }}>
          Uma colónia começa com <Tex>{'P_0'}</Tex> bactérias e duplica a cada <Tex>{'T'}</Tex> horas.
        </p>
        <Slider rotulo="t" valor={t} min={0} max={24} passo={0.1} unidade="h" onChange={v => { setACorrer(false); setTempo(v) }} />
        <div className="linha-btns">
          <button className="btn primario" onClick={() => { if (t >= 24) setTempo(0); setACorrer(v => !v) }}>
            {aCorrer ? '❚❚ Pausa' : '▶ Reproduzir'}
          </button>
          <button className="btn" onClick={() => { setACorrer(false); setTempo(0) }}>
            ⟲ t = 0
          </button>
        </div>
        <Slider rotulo="P_0" valor={P0} min={1} max={500} passo={1} onChange={setP0} />
        <Slider rotulo="T \text{ (tempo de duplicação)}" valor={T} min={0.25} max={6} passo={0.25} unidade="h" onChange={setT} formato={v => fmt(v, 2)} />
        <div className="destaque">
          <Tex bloco>{`P(t) = P_0\\times 2^{t/T} = ${P0}\\times 2^{${expoente(T)}}`}</Tex>
          <div style={{ textAlign: 'center' }}>
            Ao fim de {fmt(t, 1)} h: <span className="cr-numero grande">{fmtInteiro(Pt)}</span> bactérias
          </div>
        </div>
      </Cartao>
      <Explora
        perguntas={[
          {
            pergunta: <p>Olha para a tabela. De uma hora para a seguinte, o que acontece ao número de bactérias?</p>,
            opcoes: ['Aumenta sempre a mesma quantidade.', 'É multiplicado sempre pelo mesmo número.', 'Aumenta cada vez menos.'],
            correta: 1,
            conclusao: (
              <p>
                Em intervalos de tempo iguais, <Tex>{'P'}</Tex> é multiplicado sempre pelo mesmo fator: <Tex>{'P(t+1) = P(t)\\times 2^{1/T}'}</Tex>. É isto que
                caracteriza o <strong>crescimento exponencial</strong>. As quantidades que se somam (as diferenças) não são constantes: são cada vez maiores.
              </p>
            ),
          },
          {
            pergunta: (
              <p>
                Põe <Tex>{'T = 2'}</Tex> h. Ao fim de 24 h, por quanto ficou multiplicado o número inicial de bactérias?
              </p>
            ),
            opcoes: ['Por 12', 'Por 24', <Tex>{'\\text{Por } 2^{12} = 4096'}</Tex>, <Tex>{'\\text{Por } 2^{24}'}</Tex>],
            correta: 2,
            conclusao: (
              <p>
                Em 24 h há <Tex>{'24 \\div 2 = 12'}</Tex> duplicações, logo <Tex>{'P(24) = P_0\\times 2^{12} = 4096\\,P_0'}</Tex>. O expoente conta quantas vezes se
                duplicou.
              </p>
            ),
          },
          {
            pergunta: <p>Se duplicares o número inicial <Tex>{'P_0'}</Tex>, o que acontece ao tempo necessário para chegar a 1 milhão?</p>,
            opcoes: ['Passa a metade.', <>Diminui exatamente <Tex>{'T'}</Tex> horas.</>, 'Não muda.'],
            correta: 1,
            conclusao: (
              <p>
                Começar com o dobro é estar uma duplicação adiantado: <Tex>{'2P_0\\times 2^{t/T} = P_0\\times 2^{(t+T)/T}'}</Tex>. O gráfico desloca-se{' '}
                <Tex>{'T'}</Tex> horas para a esquerda.
              </p>
            ),
          },
          {
            pergunta: <p>Reproduz a animação com o gráfico à vista. Porque é que, durante muitas horas, a curva parece "colada" ao eixo e depois dispara?</p>,
            conclusao: (
              <p>
                Cada duplicação acrescenta tantas bactérias como as que já existem. Enquanto há poucas, os acréscimos são pequenos face ao valor final; nas últimas
                duplicações, os acréscimos são enormes. Numa escala que mostra o valor de <Tex>{'P(24)'}</Tex>, o início fica quase invisível.
              </p>
            ),
          },
        ]}
      />
      <Desafio
        titulo="Desafio: 1 milhão"
        onNovo={() => {
          setSeed(s => s + 1)
          setResposta('')
        }}
        verificar={() => {
          const n = lerNumero(resposta)
          const Pd = bacterias(desafio.P0, desafio.T)
          if (!Number.isInteger(n) || n < 0) return { ok: false, dica: 'Escreve um número inteiro de horas.' }
          if (n === desafio.resposta)
            return { ok: true, dica: `P(${n - 1}) ≈ ${fmtInteiro(Pd(n - 1))} ainda não passa de 1 milhão, mas P(${n}) ≈ ${fmtInteiro(Pd(n))} já passa.` }
          if (n < desafio.resposta) return { ok: false, dica: `Ao fim de ${n} h há cerca de ${fmtInteiro(Pd(n))} bactérias: ainda não chega.` }
          return { ok: false, dica: `Ao fim de ${n - 1} h já há cerca de ${fmtInteiro(Pd(n - 1))} bactérias. Procura a primeira hora em que se passa 1 milhão.` }
        }}
      >
        <p style={{ marginTop: 0 }}>
          Uma colónia começa com <strong>{desafio.P0}</strong> {desafio.P0 === 1 ? 'bactéria' : 'bactérias'} e duplica a cada <strong>{fmt(desafio.T, 2)} h</strong>. Ao
          fim de quantas horas completas passa a haver <strong>mais de 1 milhão</strong> de bactérias?
        </p>
        <p className="cr-nota">Põe esses valores de P₀ e T no simulador e usa o gráfico ou a tabela.</p>
        <label className="cr-check">
          <input type="checkbox" checked={mostrarMilhao} onChange={e => setMostrarMilhao(e.target.checked)} />
          Mostrar a reta P = 10⁶ (1 milhão) no gráfico
        </label>
        <Campo rotulo="Resposta:" valor={resposta} onChange={setResposta} unidade="horas" />
      </Desafio>
    </>
  )

  return <Duas grafico={grafico} lateral={lateral} />
}
