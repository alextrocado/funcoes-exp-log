import { useState } from 'react'
import { Separadores } from '../../ui/Separadores'
import Cafe from './Cafe'
import Radioativo from './Radioativo'
import Juro from './Juro'
import Logistica from './Logistica'
import './estilo.css'

type Id = 'cafe' | 'radioativo' | 'juro' | 'logistica'
const ITENS: { id: Id; titulo: string }[] = [
  { id: 'cafe', titulo: 'Café' },
  { id: 'radioativo', titulo: 'Radioativo' },
  { id: 'juro', titulo: 'Juro' },
  { id: 'logistica', titulo: 'Logística' },
]

export default function Modelacao() {
  const [ativo, setAtivo] = useState<Id>('cafe')
  return (
    <>
      <Separadores itens={ITENS} ativo={ativo} onChange={setAtivo} />
      {ativo === 'cafe' && <Cafe />}
      {ativo === 'radioativo' && <Radioativo />}
      {ativo === 'juro' && <Juro />}
      {ativo === 'logistica' && <Logistica />}
    </>
  )
}
