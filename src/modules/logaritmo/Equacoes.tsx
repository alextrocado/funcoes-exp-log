import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Plot } from '../../plot/Plot'
import { Assintota, Curva, Ponto, Rotulo } from '../../plot/primitives'
import { Cartao, Legenda } from '../../ui/Cartao'
import { Desafio } from '../../ui/Desafio'
import { Explora } from '../../ui/Explora'
import { Tex } from '../../ui/Tex'
import { gerarEquacao } from '../../math/equations'
import type { TipoEquacao } from '../../math/equations'
import { intersecoes } from '../../math/numeric'
import { fmtTex } from '../../math/format'
import { Grelha, Interruptor, Segmentado } from '../laboratorio/partilhado/ui'
import { fronteiraDominio, janelaEquacao, lerLogProps, lerSolucao, verificarSolucao } from './equacoesAux'

const TIPOS: { id: TipoEquacao; texto: string }[] = [
  { id: 'exp-base', texto: 'Exponencial: mesma base' },
  { id: 'exp-mudanca', texto: 'Exponencial: mudança de variável' },
  { id: 'log-def', texto: 'Logarítmica: definição' },
  { id: 'log-props', texto: 'Logarítmica: regras operatórias' },
]
const novaSemente = () => 1 + Math.floor(Math.random() * 1e6)
const ehLog = (t: TipoEquacao) => t === 'log-def' || t === 'log-props'

export default function Equacoes() {
  const [tipo, setTipo] = useState<TipoEquacao>('exp-base')
  const [seed, setSeed] = useState(novaSemente)
  const [vistos, setVistos] = useState(0)
  const [resp, setResp] = useState('')
  const [ramo, setRamo] = useState(false)
  const eq = useMemo(() => gerarEquacao(tipo, seed), [tipo, seed])
  const view = useMemo(() => janelaEquacao(eq, tipo), [eq, tipo])
  const [esq, dir] = useMemo(() => {
    const i = eq.tex.lastIndexOf('=')
    return [eq.tex.slice(0, i), eq.tex.slice(i + 1)]
  }, [eq])
  const pts = useMemo(() => intersecoes(eq.f, eq.g, view.xMin, view.xMax), [eq, view])
  const L = useMemo(() => (ehLog(tipo) ? fronteiraDominio(eq.f, view.xMin - 20, view.xMax) : null), [eq, tipo, view])
  const lp = tipo === 'log-props' ? lerLogProps(eq.tex) : null
  const fRamo = useMemo(() => (lp ? (x: number) => Math.log(x * (x + lp.q)) / Math.log(lp.a) : null), [lp?.a, lp?.q]) // eslint-disable-line react-hooks/exhaustive-deps

  const nova = (t: TipoEquacao = tipo) => {
    setTipo(t)
    setSeed(s => s + 1 + Math.floor(Math.random() * 997))
    setVistos(0)
    setResp('')
  }

  const legenda: [string, ReactNode][] = [
    ['var(--azul)', <Tex key="f">{`y=${esq}`}</Tex>],
    ['var(--roxo)', <Tex key="g">{`y=${dir}`}</Tex>],
    ['var(--verde)', 'solução (interseção)'],
  ]
  if (ehLog(tipo)) legenda.push(['var(--vermelho)', 'fronteira do domínio'])
  if (lp && ramo) legenda.push(['var(--rosa)', <Tex key="r">{`y=\\log_{${lp.a}}\\big(x(x${lp.q > 0 ? '+' : ''}${lp.q})\\big)`}</Tex>])

  return (
    <Grelha
      graf={
        <>
          <Plot view={view} altura={460} ariaLabel="Resolução gráfica da equação: interseção dos gráficos dos dois membros">
            {L !== null && <Assintota v={L} />}
            {fRamo && ramo && <Curva f={fRamo} cor="var(--rosa)" espessura={2.5} tracejado />}
            <Curva f={eq.g} cor="var(--roxo)" espessura={3} />
            <Curva f={eq.f} espessura={3.5} />
            {pts.map((x, i) => (
              <Ponto key={i} x={x} y={eq.f(x)} cor="var(--verde)" r={7} rotulo={`x=${fmtTex(x, 2)}`} rdy={-18} />
            ))}
            {ehLog(tipo) &&
              eq.rejeitadas.map((r, i) => (
                <g key={'r' + i}>
                  <Ponto x={r} y={eq.g(r)} cor="var(--vermelho)" oco r={6} />
                  <Rotulo x={r} y={eq.g(r)} tex={`x=${fmtTex(r)}\\notin D`} cor="var(--vermelho)" dx={0} dy={-22} ancora="meio" />
                </g>
              ))}
          </Plot>
          <Legenda itens={legenda} />
          {pts.length === 0 && <p style={{ color: 'var(--muted)' }}>Os gráficos não se intersetam nesta janela.</p>}
        </>
      }
      ctrl={
        <>
          <Cartao titulo="Equação">
            <Segmentado largo rotulo="Tipo de equação" itens={TIPOS} valor={tipo} onChange={t => nova(t)} />
            <div className="lab-expr" style={{ marginTop: 12 }}>
              <Tex>{eq.tex}</Tex>
            </div>
            {lp && (
              <Interruptor ligado={ramo} onChange={setRamo}>
                Mostrar também <Tex>{`y=\\log_{${lp.a}}\\big(x(x${lp.q > 0 ? '+' : ''}${lp.q})\\big)`}</Tex>
              </Interruptor>
            )}
            <div className="linha-btns" style={{ marginTop: 8 }}>
              <button className="btn" onClick={() => nova()}>
                Nova equação
              </button>
            </div>
          </Cartao>
          <Desafio
            key={tipo + seed}
            titulo="Resolve"
            verificar={() => verificarSolucao(eq, tipo, lerSolucao(resp))}
            onNovo={() => nova()}
          >
            <p style={{ marginTop: 0 }}>Resolve a equação no caderno e escreve a solução.</p>
            <div className="resposta">
              <label htmlFor="resp-eq">
                <Tex>{'x='}</Tex>
              </label>
              <input id="resp-eq" value={resp} onChange={e => setResp(e.target.value)} placeholder="ex.: 3" />
            </div>
          </Desafio>
          <Cartao titulo="Resolução analítica" etiqueta={`${Math.min(vistos, eq.passos.length)} / ${eq.passos.length}`}>
            {vistos === 0 && <p style={{ marginTop: 0, color: 'var(--muted)' }}>Tenta primeiro sozinho. Depois revela um passo de cada vez.</p>}
            <ol className="passos-resolucao">
              {eq.passos.slice(0, vistos).map((p, i) => (
                <li key={i}>
                  <Tex>{p}</Tex>
                </li>
              ))}
            </ol>
            <div className="linha-btns" style={{ marginTop: 10 }}>
              <button className="btn primario" disabled={vistos >= eq.passos.length} onClick={() => setVistos(v => v + 1)}>
                Mostrar passo seguinte
              </button>
              <button className="btn" disabled={vistos >= eq.passos.length} onClick={() => setVistos(eq.passos.length)}>
                Mostrar tudo
              </button>
              {vistos > 0 && (
                <button className="btn" onClick={() => setVistos(0)}>
                  Esconder
                </button>
              )}
            </div>
          </Cartao>
        </>
      }
      extra={<Explora perguntas={PERGUNTAS} />}
    />
  )
}

const PERGUNTAS = [
  {
    pergunta: <p>No gráfico, cada membro da equação é uma função. Onde se lê a solução?</p>,
    opcoes: ['Na ordenada do ponto de interseção', 'Na abcissa do ponto de interseção', 'No ponto onde o gráfico azul corta o eixo Ox'],
    correta: 1,
    conclusao: (
      <p>
        <Tex>{'f(x)=g(x)'}</Tex> para os <Tex>x</Tex> em que os gráficos se encontram: as soluções são as abcissas dos pontos de interseção. É assim que se resolve
        graficamente (e que se confirma uma resolução analítica).
      </p>
    ),
  },
  {
    pergunta: (
      <p>
        Escolhe “Logarítmica: regras operatórias”. Na resolução aparece uma equação do 2.º grau com duas soluções. Quantos pontos de interseção vês no gráfico?
      </p>
    ),
    opcoes: ['Dois', 'Um', 'Nenhum'],
    correta: 1,
    conclusao: (
      <p>
        Só um: a outra solução da equação do 2.º grau não pertence ao domínio <Tex>{'\\{x: x>0\\wedge x+q>0\\}'}</Tex>. Por isso começa-se sempre por determinar o domínio
        e no fim verifica-se cada solução.
      </p>
    ),
  },
  {
    pergunta: (
      <p>
        Nessa mesma equação liga “Mostrar também <Tex>{'y=\\log_a\\big(x(x+q)\\big)'}</Tex>”. Onde está a solução rejeitada?
      </p>
    ),
    opcoes: ['Num ramo à esquerda que só a curva rosa tem', 'Na curva azul, fora da janela', 'Não aparece em lado nenhum'],
    correta: 0,
    conclusao: (
      <p>
        <Tex>{'\\log_a x+\\log_a(x+q)'}</Tex> e <Tex>{'\\log_a\\big(x(x+q)\\big)'}</Tex> só são iguais quando <Tex>{'x>0'}</Tex> e <Tex>{'x+q>0'}</Tex>. Ao aplicar a regra do
        produto ganha-se um ramo novo (onde <Tex>x</Tex> e <Tex>{'x+q'}</Tex> são negativos) e é aí que nasce a solução que não serve.
      </p>
    ),
  },
  {
    pergunta: (
      <p>
        Escolhe “Exponencial: mudança de variável”. Porque é que a solução <Tex>{'y<0'}</Tex> da equação em <Tex>y</Tex> não dá nenhum <Tex>x</Tex>?
      </p>
    ),
    opcoes: [<span key="1">Porque <Tex>{'y=a^x>0'}</Tex> para todo o <Tex>x</Tex></span>, 'Porque a calculadora não deixa', <span key="3">Porque <Tex>{'x'}</Tex> tem de ser positivo</span>],
    correta: 0,
    conclusao: (
      <p>
        O contradomínio de <Tex>{'a^x'}</Tex> é <Tex>{'\\mathbb{R}^+'}</Tex>, logo <Tex>{'a^x=-n'}</Tex> é impossível. No gráfico vê-se um único zero.
      </p>
    ),
  },
]
