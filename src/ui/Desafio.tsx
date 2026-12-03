import { useState } from 'react'
import type { ReactNode } from 'react'
import { Cartao } from './Cartao'

export type Resultado = boolean | { ok: boolean; dica?: ReactNode }

/** Desafio com verificação e feedback imediato. */
export function Desafio({ titulo = 'Desafio', children, verificar, onNovo, textoBotao = 'Verificar' }: { titulo?: string; children: ReactNode; verificar: () => Resultado; onNovo?: () => void; textoBotao?: string }) {
  const [res, setRes] = useState<{ ok: boolean; dica?: ReactNode } | null>(null)
  return (
    <Cartao titulo={titulo} etiqueta="desafio">
      {children}
      <div className="linha-btns" style={{ marginTop: 10 }}>
        <button
          className="btn laranja"
          onClick={() => {
            const r = verificar()
            setRes(typeof r === 'boolean' ? { ok: r } : r)
          }}
        >
          {textoBotao}
        </button>
        {onNovo && (
          <button
            className="btn"
            onClick={() => {
              setRes(null)
              onNovo()
            }}
          >
            Novo desafio
          </button>
        )}
      </div>
      {res && (
        <p className={res.ok ? 'feedback-ok' : 'feedback-nao'} role="status">
          {res.ok ? 'Muito bem! ' : 'Ainda não. '}
          <span style={{ fontWeight: 400, color: 'var(--fg)' }}>{res.dica}</span>
        </p>
      )}
    </Cartao>
  )
}
