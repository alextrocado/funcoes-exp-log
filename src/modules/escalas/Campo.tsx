import { useId } from 'react'

/** Campo para escrever um número (teclado numérico no telemóvel). */
export function Campo({ rotulo, valor, onChange, unidade }: { rotulo: string; valor: string; onChange: (s: string) => void; unidade?: string }) {
  const id = 'c' + useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <div className="esc-campo">
      <label htmlFor={id}>{rotulo}</label>
      <input id={id} type="text" inputMode="decimal" autoComplete="off" value={valor} onChange={e => onChange(e.target.value)} />
      {unidade && <span>{unidade}</span>}
    </div>
  )
}
