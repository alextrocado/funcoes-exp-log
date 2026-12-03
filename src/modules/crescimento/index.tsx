import { useState } from 'react'
import { Separadores } from '../../ui/Separadores'
import Bacterias from './Bacterias'
import LinearExp from './LinearExp'
import Decrescimento from './Decrescimento'
import './estilo.css'

type Id = 'bacterias' | 'comparar' | 'decrescimento'
const ITENS: { id: Id; titulo: string }[] = [
  { id: 'bacterias', titulo: 'Bactérias' },
  { id: 'comparar', titulo: 'Linear vs exponencial' },
  { id: 'decrescimento', titulo: 'Decrescimento' },
]

export default function Crescimento() {
  const [ativo, setAtivo] = useState<Id>('bacterias')
  return (
    <>
      <Separadores itens={ITENS} ativo={ativo} onChange={setAtivo} />
      {ativo === 'bacterias' && <Bacterias />}
      {ativo === 'comparar' && <LinearExp />}
      {ativo === 'decrescimento' && <Decrescimento />}
    </>
  )
}
