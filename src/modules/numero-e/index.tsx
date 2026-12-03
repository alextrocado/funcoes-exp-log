import { useState } from 'react'
import { Separadores } from '../../ui/Separadores'
import ProcuraE from './ProcuraE'
import JuroE from './JuroE'
import Euler from './Euler'
import './estilo.css'

type Sep = 'derivada' | 'juro' | 'euler'

const SEPARADORES: { id: Sep; titulo: string }[] = [
  { id: 'derivada', titulo: 'A função igual à sua derivada' },
  { id: 'juro', titulo: '(1 + 1/n)ⁿ e o juro' },
  { id: 'euler', titulo: 'Euler e o número e' },
]

export default function NumeroE() {
  const [sep, setSep] = useState<Sep>('derivada')
  return (
    <>
      <Separadores itens={SEPARADORES} ativo={sep} onChange={setSep} />
      {sep === 'derivada' && <ProcuraE />}
      {sep === 'juro' && <JuroE />}
      {sep === 'euler' && <Euler />}
    </>
  )
}
