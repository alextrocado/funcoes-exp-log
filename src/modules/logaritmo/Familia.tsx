import { useState } from 'react'
import type { ReactNode } from 'react'
import type { Janela } from '../../plot/Plot'
import { Explora } from '../../ui/Explora'
import { Tex } from '../../ui/Tex'
import { LabFamilia } from '../laboratorio/partilhado/LabFamilia'
import { DesafioAlvo } from '../laboratorio/partilhado/DesafioAlvo'
import { Segmentado } from '../laboratorio/partilhado/ui'
import type { Params } from '../laboratorio/partilhado/familia'
import type { Linha } from '../laboratorio/descricaoExp'
import { descricaoLog } from './descricaoLog'

const VIEW: Janela = { xMin: -6, xMax: 8, yMin: -6, yMax: 6 }
const PARTIDA: Params = { a: 2, b: 1, c: 0, d: 0 }

const linha = (l: Linha): ReactNode => (
  <>
    <Tex>{l.tex}</Tex>
    {l.nota && <span className="nota">{l.nota}</span>}
  </>
)

export default function Familia() {
  const [modo, setModo] = useState<'lab' | 'desafio'>('lab')
  const [p, setP] = useState<Params>(PARTIDA)
  const dsc = descricaoLog(p)
  const linhas: [ReactNode, ReactNode][] = [
    ['Domínio', linha(dsc.dominio)],
    ['Contradomínio', linha(dsc.contradominio)],
    ['Assíntota', linha(dsc.assintota)],
    ['Zero', linha(dsc.zero)],
    ['Interseção com Oy', linha(dsc.oy)],
    ['Monotonia', linha(dsc.monotonia)],
    [<Tex key="l1">{'x\\to c^{+}'}</Tex>, linha(dsc.limC)],
    [<Tex key="l2">{'x\\to+\\infty'}</Tex>, linha(dsc.limMais)],
  ]
  return (
    <>
      <div style={{ marginBottom: 14 }}>
        <Segmentado
          rotulo="Atividade"
          itens={[
            { id: 'lab', texto: 'Laboratório' },
            { id: 'desafio', texto: 'Acerta no gráfico' },
          ]}
          valor={modo}
          onChange={setModo}
        />
      </div>
      {modo === 'lab' ? (
        <LabFamilia tipo="log" p={p} setP={setP} view={VIEW} linhas={linhas} partida={PARTIDA} extra={<Explora perguntas={PERGUNTAS} />} />
      ) : (
        <DesafioAlvo tipo="log" view={VIEW} />
      )}
    </>
  )
}

const PERGUNTAS = [
  {
    pergunta: <p>Que parâmetro(s) mudam o domínio da função?</p>,
    opcoes: ['Só c', 'c e d', 'a e c', 'Todos'],
    correta: 0,
    conclusao: (
      <p>
        O logaritmo só existe se <Tex>{'x-c>0'}</Tex>, logo <Tex>{'D_f=\\left]c,+\\infty\\right['}</Tex> e a assíntota vertical é <Tex>{'x=c'}</Tex>. Os outros parâmetros
        só mexem nas ordenadas.
      </p>
    ),
  },
  {
    pergunta: (
      <p>
        No laboratório da exponencial havia funções sem zeros. Aqui consegues encontrar parâmetros (com <Tex>{'b\\neq 0'}</Tex>) para os quais <Tex>f</Tex> não tenha zeros?
      </p>
    ),
    opcoes: ['Sim, quando d e b têm o mesmo sinal', 'Sim, quando c > 0', 'Não: tem sempre exatamente um zero'],
    correta: 2,
    conclusao: (
      <p>
        <Tex>{"D'_f=\\mathbb{R}"}</Tex> e <Tex>f</Tex> é monótona, por isso o valor 0 é atingido uma única vez:{' '}
        <Tex>{'f(x)=0\\iff \\log_a(x-c)=-\\frac{d}{b}\\iff x=c+a^{-d/b}'}</Tex>.
      </p>
    ),
  },
  {
    pergunta: (
      <p>
        Quando é que o gráfico interseta o eixo <Tex>Oy</Tex>?
      </p>
    ),
    opcoes: [<span key="1">Sempre</span>, <span key="2">Só quando <Tex>{'c<0'}</Tex></span>, <span key="3">Só quando <Tex>{'d>0'}</Tex></span>],
    correta: 1,
    conclusao: (
      <p>
        Só se <Tex>{'0\\in D_f'}</Tex>, isto é, <Tex>{'0>c'}</Tex>. Nesse caso o ponto é <Tex>{'\\left(0,\\ b\\log_a(-c)+d\\right)'}</Tex>. Com <Tex>{'c=0'}</Tex> o eixo{' '}
        <Tex>Oy</Tex> é a própria assíntota.
      </p>
    ),
  },
  {
    pergunta: (
      <p>
        Usa “Ver a transformação”. Qual dos passos muda a assíntota vertical?
      </p>
    ),
    opcoes: ['A translação horizontal', 'A dilatação vertical', 'A reflexão', 'A translação vertical'],
    correta: 0,
    conclusao: (
      <p>
        Só a translação horizontal (de vetor <Tex>{'(c,0)'}</Tex>) move a reta <Tex>{'x=0'}</Tex> para <Tex>{'x=c'}</Tex>. Dilatações e reflexões verticais e translações
        verticais deixam as retas verticais no mesmo sítio. A monotonia segue a mesma regra da exponencial: crescente se <Tex>{'a>1'}</Tex> e <Tex>{'b>0'}</Tex>, ou{' '}
        <Tex>{'0<a<1'}</Tex> e <Tex>{'b<0'}</Tex>.
      </p>
    ),
  },
]
