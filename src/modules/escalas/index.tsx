import { useState } from 'react'
import { Separadores } from '../../ui/Separadores'
import { Acuidade } from './Acuidade'
import { Decibeis } from './Decibeis'
import { PH } from './PH'
import './estilo.css'

type Id = 'ph' | 'db' | 'acuidade'
const ITENS: { id: Id; titulo: string }[] = [
  { id: 'ph', titulo: 'pH' },
  { id: 'db', titulo: 'Decibéis' },
  { id: 'acuidade', titulo: 'Acuidade visual' },
]

export default function Escalas() {
  const [ativo, setAtivo] = useState<Id>('ph')
  return (
    <>
      <Separadores itens={ITENS} ativo={ativo} onChange={setAtivo} />
      {ativo === 'ph' && <PH />}
      {ativo === 'db' && <Decibeis />}
      {ativo === 'acuidade' && <Acuidade />}
    </>
  )
}
