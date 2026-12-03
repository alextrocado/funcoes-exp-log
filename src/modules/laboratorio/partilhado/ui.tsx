import type { ReactNode } from 'react'
import { Slider } from '../../../ui/Slider'
import { baseTexto, perto } from './texto'
import './estilo.css'

/** Gráfico | controlos, com "extra" por baixo do gráfico (no telemóvel: gráfico, controlos, extra). */
export function Grelha({ graf, ctrl, extra }: { graf: ReactNode; ctrl: ReactNode; extra?: ReactNode }) {
  return (
    <div className="lab">
      <div className="lab-graf">{graf}</div>
      <div className="lab-ctrl">{ctrl}</div>
      {extra && <div className="lab-extra">{extra}</div>}
    </div>
  )
}

/** Grupo de botões em que só um está ativo (não usa ← →, para não colidir com os separadores). */
export function Segmentado<T extends string | number>({ itens, valor, onChange, largo, rotulo }: { itens: { id: T; texto: ReactNode }[]; valor: T | null; onChange: (id: T) => void; largo?: boolean; rotulo?: string }) {
  return (
    <div className={'segmentado' + (largo ? ' largo' : '')} role="group" aria-label={rotulo}>
      {itens.map(it => (
        <button key={String(it.id)} type="button" aria-pressed={valor === it.id} onClick={() => onChange(it.id)}>
          {it.texto}
        </button>
      ))}
    </div>
  )
}

export function Interruptor({ ligado, onChange, children }: { ligado: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="interruptor">
      <input type="checkbox" checked={ligado} onChange={e => onChange(e.target.checked)} />
      <span>{children}</span>
    </label>
  )
}

export const BASES_RAPIDAS = [0.5, 2, Math.E, 3]

/** Slider da base a ∈ ]0, max], a ≠ 1, com bases rápidas e aviso perto de 1. */
export function SliderBase({ a, onChange, tipo, max = 5, bases = BASES_RAPIDAS }: { a: number; onChange: (a: number) => void; tipo: 'exp' | 'log'; max?: number; bases?: number[] }) {
  const quase1 = Math.abs(a - 1) < 0.15
  const aviso = !quase1
    ? undefined
    : tipo === 'exp'
      ? 'a está muito perto de 1: o gráfico fica quase horizontal. Com a = 1 teríamos 1ˣ = 1 (função constante), por isso a base tem de ser diferente de 1.'
      : 'a está muito perto de 1: o gráfico fica quase vertical. Com a = 1 não há logaritmo (1ʸ = 1 para todo o y), por isso a base tem de ser diferente de 1.'
  return (
    <>
      <Slider rotulo="a\ \text{(base)}" valor={a} min={0.1} max={max} passo={0.05} evitar={[1]} onChange={onChange} formato={baseTexto} aviso={aviso} />
      <div className="bases-rapidas">
        <span>Bases:</span>
        <Segmentado
          rotulo="Bases rápidas"
          itens={bases.map(b => ({ id: b, texto: perto(b, Math.E) ? 'e' : perto(b, 0.5) ? '½' : baseTexto(b) }))}
          valor={bases.find(b => perto(a, b, 1e-6)) ?? null}
          onChange={onChange}
        />
      </div>
    </>
  )
}
