import { useState } from 'react'
import { Separadores } from '../../ui/Separadores'
import OQueE from './OQueE'
import Familia from './Familia'
import Regras from './Regras'
import Equacoes from './Equacoes'

type Sep = 'oque' | 'familia' | 'regras' | 'equacoes'
const SEPARADORES: { id: Sep; titulo: string }[] = [
  { id: 'oque', titulo: 'O que é um logaritmo' },
  { id: 'familia', titulo: 'Família b·logₐ(x−c)+d' },
  { id: 'regras', titulo: 'Regras e mudança de base' },
  { id: 'equacoes', titulo: 'Equações' },
]

export default function Logaritmo() {
  const [sep, setSep] = useState<Sep>('oque')
  return (
    <>
      <Separadores itens={SEPARADORES} ativo={sep} onChange={setSep} />
      {sep === 'oque' && <OQueE />}
      {sep === 'familia' && <Familia />}
      {sep === 'regras' && <Regras />}
      {sep === 'equacoes' && <Equacoes />}
    </>
  )
}
