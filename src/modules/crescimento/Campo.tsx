import { useId } from 'react'
import type { ReactNode } from 'react'

/** Caixa para o aluno escrever um número (aceita vírgula decimal). */
export function Campo({ rotulo, valor, onChange, unidade }: { rotulo: ReactNode; valor: string; onChange: (v: string) => void; unidade?: string }) {
  const id = useId()
  return (
    <div className="cr-campo">
      <label htmlFor={id}>{rotulo}</label>
      <input id={id} type="text" inputMode="decimal" autoComplete="off" value={valor} onChange={e => onChange(e.target.value)} />
      {unidade && <span>{unidade}</span>}
    </div>
  )
}
