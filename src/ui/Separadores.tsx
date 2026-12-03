import { useEffect } from 'react'

export function Separadores<T extends string>({ itens, ativo, onChange }: { itens: { id: T; titulo: string }[]; ativo: T; onChange: (id: T) => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, select, [role="slider"]')) return
      const i = itens.findIndex(s => s.id === ativo)
      if (e.key === 'ArrowRight' && i < itens.length - 1) onChange(itens[i + 1].id)
      if (e.key === 'ArrowLeft' && i > 0) onChange(itens[i - 1].id)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [itens, ativo, onChange])
  return (
    <div className="separadores" role="tablist">
      {itens.map(s => (
        <button key={s.id} role="tab" aria-selected={s.id === ativo} onClick={() => onChange(s.id)}>
          {s.titulo}
        </button>
      ))}
    </div>
  )
}
