import { Tex } from './Tex'
import { fmt } from '../math/format'

type Props = {
  /** rótulo em TeX (ex.: 'a') */
  rotulo: string
  valor: number
  min: number
  max: number
  passo: number
  onChange: (v: number) => void
  formato?: (v: number) => string
  /** valores a saltar (ex.: [1] para a ≠ 1) */
  evitar?: number[]
  aviso?: string
  unidade?: string
}

export function Slider({ rotulo, valor, min, max, passo, onChange, formato, evitar, aviso, unidade }: Props) {
  const id = 'sl-' + rotulo.replace(/[^a-z0-9]/gi, '')
  const muda = (v: number) => {
    if (evitar?.some(e => Math.abs(v - e) < passo / 2)) {
      const dir = v >= valor ? 1 : -1
      v = v + dir * passo
    }
    onChange(Math.round(v / passo) * passo)
  }
  return (
    <div className="slider">
      <label htmlFor={id}>
        <Tex>{rotulo}</Tex>
      </label>
      <span className="valor">
        {formato ? formato(valor) : fmt(valor, passo < 0.01 ? 3 : passo < 0.1 ? 2 : passo < 1 ? 1 : 0)}
        {unidade ? ` ${unidade}` : ''}
      </span>
      <input id={id} type="range" min={min} max={max} step={passo} value={valor} onChange={e => muda(parseFloat(e.target.value))} />
      {aviso && <span className="aviso">{aviso}</span>}
    </div>
  )
}
