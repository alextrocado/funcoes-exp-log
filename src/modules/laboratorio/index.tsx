import { useState } from 'react'
import type { ReactNode } from 'react'
import { Separadores } from '../../ui/Separadores'
import { Explora } from '../../ui/Explora'
import { Tex } from '../../ui/Tex'
import type { Janela } from '../../plot/Plot'
import { LabFamilia } from './partilhado/LabFamilia'
import { DesafioAlvo } from './partilhado/DesafioAlvo'
import type { Params } from './partilhado/familia'
import { descricaoExp } from './descricaoExp'
import type { Linha } from './descricaoExp'

type Sep = 'lab' | 'desafio'
const SEPARADORES: { id: Sep; titulo: string }[] = [
  { id: 'lab', titulo: 'Laboratório' },
  { id: 'desafio', titulo: 'Acerta no gráfico' },
]
const VIEW: Janela = { xMin: -6, xMax: 6, yMin: -6, yMax: 7 }
const PARTIDA: Params = { a: 2, b: 1, c: 0, d: 0 }

const linha = (l: Linha): ReactNode => (
  <>
    <Tex>{l.tex}</Tex>
    {l.nota && <span className="nota">{l.nota}</span>}
  </>
)

export default function Laboratorio() {
  const [sep, setSep] = useState<Sep>('lab')
  const [p, setP] = useState<Params>(PARTIDA)
  const dsc = descricaoExp(p)
  const linhas: [ReactNode, ReactNode][] = [
    ['Domínio', linha(dsc.dominio)],
    ['Contradomínio', linha(dsc.contradominio)],
    ['Assíntota', linha(dsc.assintota)],
    ['Interseção com Oy', linha(dsc.oy)],
    ['Zeros', linha(dsc.zero)],
    ['Monotonia', linha(dsc.monotonia)],
    [<Tex key="l1">{'x\\to+\\infty'}</Tex>, linha(dsc.limMais)],
    [<Tex key="l2">{'x\\to-\\infty'}</Tex>, linha(dsc.limMenos)],
  ]
  return (
    <>
      <Separadores itens={SEPARADORES} ativo={sep} onChange={setSep} />
      {sep === 'lab' ? (
        <LabFamilia tipo="exp" p={p} setP={setP} view={VIEW} linhas={linhas} partida={PARTIDA} extra={<Explora perguntas={PERGUNTAS} />} />
      ) : (
        <DesafioAlvo tipo="exp" view={VIEW} />
      )}
    </>
  )
}

const PERGUNTAS = [
  {
    pergunta: (
      <p>
        Mantém <Tex>{'b>0'}</Tex> e mexe em <Tex>a</Tex>, <Tex>c</Tex> e <Tex>d</Tex>. Qual é sempre o contradomínio?
      </p>
    ),
    opcoes: [<Tex key="1">{'\\left]c,\\ +\\infty\\right['}</Tex>, <Tex key="2">{'\\left]d,\\ +\\infty\\right['}</Tex>, <Tex key="3">{'\\mathbb{R}^+'}</Tex>, <Tex key="4">{'\\mathbb{R}'}</Tex>],
    correta: 1,
    conclusao: (
      <p>
        Como <Tex>{'a^{x-c}>0'}</Tex>, se <Tex>{'b>0'}</Tex> então <Tex>{'b\\cdot a^{x-c}>0'}</Tex> e <Tex>{'f(x)>d'}</Tex>: <Tex>{"D'_f=\\left]d,+\\infty\\right["}</Tex>. Com{' '}
        <Tex>{'b<0'}</Tex> fica <Tex>{"D'_f=\\left]-\\infty,d\\right["}</Tex>. Só <Tex>d</Tex> e o sinal de <Tex>b</Tex> contam.
      </p>
    ),
  },
  {
    pergunta: <p>Que parâmetros mudam a posição da assíntota horizontal?</p>,
    opcoes: ['Só d', 'c e d', 'b e d', 'Todos'],
    correta: 0,
    conclusao: (
      <p>
        A assíntota é sempre <Tex>{'y=d'}</Tex>. O <Tex>c</Tex> desloca o gráfico na horizontal (a reta horizontal não muda) e o <Tex>b</Tex> dilata ou reflete em relação à
        assíntota antes da translação vertical.
      </p>
    ),
  },
  {
    pergunta: (
      <p>
        Fixa <Tex>{'a=2'}</Tex>, <Tex>{'b=1'}</Tex>, <Tex>{'c=0'}</Tex> e varia <Tex>d</Tex>. Para que valores de <Tex>d</Tex> a função tem um zero?
      </p>
    ),
    opcoes: [<Tex key="1">{'d<0'}</Tex>, <Tex key="2">{'d>0'}</Tex>, <Tex key="3">{'d\\neq 0'}</Tex>, 'Para todos os valores de d'],
    correta: 0,
    conclusao: (
      <p>
        <Tex>{'f(x)=0\\Leftrightarrow a^{x-c}=-\\frac{d}{b}'}</Tex>, que só tem solução se <Tex>{'-\\frac{d}{b}>0'}</Tex>, isto é, se <Tex>b</Tex> e <Tex>d</Tex> tiverem sinais
        contrários. Nesse caso <Tex>{'x=c+\\log_a\\left(-\\frac{d}{b}\\right)'}</Tex>.
      </p>
    ),
  },
  {
    pergunta: (
      <p>
        Experimenta as quatro combinações <Tex>{'a>1'}</Tex> ou <Tex>{'0<a<1'}</Tex> com <Tex>{'b>0'}</Tex> ou <Tex>{'b<0'}</Tex>. Quando é que <Tex>f</Tex> é crescente?
      </p>
    ),
    opcoes: [
      <span key="1">Sempre que <Tex>{'a>1'}</Tex></span>,
      <span key="2">Sempre que <Tex>{'b>0'}</Tex></span>,
      <span key="3">
        Quando <Tex>{'a>1'}</Tex> e <Tex>{'b>0'}</Tex>, ou quando <Tex>{'0<a<1'}</Tex> e <Tex>{'b<0'}</Tex>
      </span>,
    ],
    correta: 2,
    conclusao: (
      <p>
        <Tex>{'a^{x}'}</Tex> é crescente se <Tex>{'a>1'}</Tex> e decrescente se <Tex>{'0<a<1'}</Tex>; um <Tex>b</Tex> negativo reflete o gráfico e troca a monotonia. As
        translações (<Tex>c</Tex> e <Tex>d</Tex>) nunca mudam a monotonia.
      </p>
    ),
  },
  {
    pergunta: (
      <p>
        Compara <Tex>{'a=2,\\ b=1,\\ c=1,\\ d=0'}</Tex> com <Tex>{'a=2,\\ b=0{,}5,\\ c=0,\\ d=0'}</Tex>. O que observas?
      </p>
    ),
    opcoes: ['Os gráficos são diferentes', 'Os gráficos coincidem', 'Só têm a mesma assíntota'],
    correta: 1,
    conclusao: (
      <p>
        <Tex>{'2^{x-1}=2^{x}\\cdot 2^{-1}=\\tfrac12\\cdot 2^{x}'}</Tex>. Na exponencial, uma translação horizontal tem o mesmo efeito que uma dilatação vertical: a mesma
        função pode ter mais do que uma expressão.
      </p>
    ),
  },
]
