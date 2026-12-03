import { useState } from 'react'
import type { ReactNode } from 'react'
import { Cartao } from './Cartao'

export type Pergunta = {
  pergunta: ReactNode
  /** opções de escolha; sem opções, o aluno escreve a conjetura */
  opcoes?: ReactNode[]
  correta?: number
  conclusao: ReactNode
}

/** Perguntas guiadas: o aluno explora, responde e só depois vê a conclusão. */
export function Explora({ perguntas, titulo = 'Explora' }: { perguntas: Pergunta[]; titulo?: string }) {
  const [i, setI] = useState(0)
  const [escolha, setEscolha] = useState<Record<number, number>>({})
  const [revelada, setRevelada] = useState<Record<number, boolean>>({})
  const [texto, setTexto] = useState<Record<number, string>>({})
  const p = perguntas[i]
  const esc = escolha[i]
  const mostrar = revelada[i] || (p.opcoes !== undefined && esc !== undefined && esc === p.correta)
  return (
    <Cartao titulo={titulo} etiqueta={`${i + 1} / ${perguntas.length}`}>
      <div>{p.pergunta}</div>
      {p.opcoes ? (
        <div className="opcoes">
          {p.opcoes.map((o, k) => (
            <button
              key={k}
              className={esc === k ? (k === p.correta ? 'certa' : 'errada') : undefined}
              onClick={() => setEscolha({ ...escolha, [i]: k })}
            >
              {o}
            </button>
          ))}
          {esc !== undefined && esc !== p.correta && <span className="feedback-nao">Ainda não. Volta a explorar o gráfico e tenta outra vez.</span>}
        </div>
      ) : (
        <textarea className="conjetura" placeholder="Escreve aqui a tua conjetura…" value={texto[i] ?? ''} onChange={e => setTexto({ ...texto, [i]: e.target.value })} />
      )}
      {mostrar ? (
        <div className="conclusao">{p.conclusao}</div>
      ) : (
        <div className="linha-btns" style={{ marginTop: 8 }}>
          <button className="btn" onClick={() => setRevelada({ ...revelada, [i]: true })}>
            Ver conclusão
          </button>
        </div>
      )}
      <div className="explora-nav">
        <button className="btn" disabled={i === 0} onClick={() => setI(i - 1)}>
          ← Anterior
        </button>
        <button className="btn primario" disabled={i === perguntas.length - 1} onClick={() => setI(i + 1)}>
          Seguinte →
        </button>
      </div>
    </Cartao>
  )
}
