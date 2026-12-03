import { useState } from 'react'
import { Separadores } from '../../ui/Separadores'
import { Raizes } from './Raizes'
import { Reflexao } from './Reflexao'
import { Restringir } from './Restringir'
import { TesteReta } from './TesteReta'
import './estilo.css'

type Id = 'teste' | 'restringir' | 'reflexao' | 'raizes'
const ITENS: { id: Id; titulo: string }[] = [
  { id: 'teste', titulo: 'Teste da reta horizontal' },
  { id: 'restringir', titulo: 'Restringir o domínio' },
  { id: 'reflexao', titulo: 'Reflexão em y = x' },
  { id: 'raizes', titulo: 'Raízes e potências' },
]

export default function Inversa() {
  const [ativo, setAtivo] = useState<Id>('teste')
  return (
    <>
      <Separadores itens={ITENS} ativo={ativo} onChange={setAtivo} />
      {ativo === 'teste' && <TesteReta />}
      {ativo === 'restringir' && <Restringir />}
      {ativo === 'reflexao' && <Reflexao />}
      {ativo === 'raizes' && <Raizes />}
    </>
  )
}
