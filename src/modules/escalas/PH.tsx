import { useState } from 'react'
import { fmt, fmtTex } from '../../math/format'
import { Cartao, Duas, Propriedades } from '../../ui/Cartao'
import { Desafio } from '../../ui/Desafio'
import { Explora } from '../../ui/Explora'
import { Slider } from '../../ui/Slider'
import { Tex } from '../../ui/Tex'
import { Campo } from './Campo'
import { fmtSig, fmtSigTex, HdepH, lerNumero, pHdeH, potencia10, SUBSTANCIAS } from './escalas'
import type { Escala } from './escalas'
import { Interruptor, Regua } from './Regua'

const ESCALA: Escala = { lin: [0, 1], log: [-14, 0], decrescente: true }
const MARCAS_LIN = [0, 0.2, 0.4, 0.6, 0.8, 1].map(v => ({ valor: v, texto: fmt(v, 1) }))
const MARCAS_LOG = Array.from({ length: 15 }, (_, k) => ({ valor: Math.pow(10, -k), texto: potencia10(-k), sub: `pH ${k}` }))
/** cores aproximadas do indicador universal, de pH 0 a pH 14 */
const INDICADOR = ['#d7263d', '#ee5a2f', '#f59b2b', '#efd431', '#b5d43b', '#5fbf4a', '#2f9e5a', '#2a9d8f', '#2f7fb8', '#3a5fb0', '#4a47a3', '#5b3a96', '#6a2f8a']

function classifica(pH: number): string {
  if (Math.abs(pH - 7) < 1e-9) return 'neutra'
  return pH < 7 ? 'ácida' : 'básica'
}

export function PH() {
  const [log, setLog] = useState(false)
  const [pH, setPH] = useState(3)
  const H = HdepH(pH)
  const vsAgua = Math.pow(10, 7 - pH)

  const grafico = (
    <Cartao titulo="Concentração de iões H⁺ (mol/L)">
      <Interruptor log={log} onChange={setLog} />
      <Regua
        itens={SUBSTANCIAS.map(s => ({ valor: HdepH(s.pH), rotulo: `${s.nome} · pH ${fmt(s.pH, 1)}`, onClick: () => setPH(s.pH), ativo: Math.abs(s.pH - pH) < 1e-9 }))}
        marcadores={[{ valor: H, rotulo: `a tua solução: pH ${fmt(pH, 1)}`, cor: 'var(--laranja)' }]}
        escala={ESCALA}
        logaritmica={log}
        marcasLin={MARCAS_LIN}
        marcasLog={MARCAS_LOG}
        faixa={INDICADOR}
        titulo="[H⁺]"
        ariaLabel="Eixo com a concentração de H⁺ de várias substâncias"
      />
      <p className="secundario esc-nota">
        O eixo está orientado como a escala de pH: mais ácido à esquerda. No eixo linear vai de 1 mol/L a 0; no logarítmico, de 10⁰ a 10⁻¹⁴ mol/L. Toca numa
        substância para a escolheres.
      </p>
    </Cartao>
  )

  const lateral = (
    <Cartao titulo="A tua solução">
      <Slider rotulo={'\\text{pH}'} valor={pH} min={0} max={14} passo={0.1} onChange={setPH} />
      <div className="esc-formula">
        <Tex bloco>{'\\text{pH} = -\\log\\,[\\text{H}^+]'}</Tex>
        <Tex bloco>{`[\\text{H}^+] = 10^{-${fmtTex(pH, 1)}} ${Number.isInteger(Math.round(pH * 10) / 10) ? '=' : '\\approx'} ${fmtSigTex(H)}\\ \\text{mol/L}`}</Tex>
      </div>
      <Propriedades
        linhas={[
          ['Solução', classifica(pH)],
          ['[H⁺]', `${fmtSig(H)} mol/L`],
          [
            'Comparada com a água pura',
            Math.abs(pH - 7) < 1e-9 ? 'a mesma [H⁺]' : pH < 7 ? `${fmtSig(vsAgua)} vezes mais H⁺` : `${fmtSig(1 / vsAgua)} vezes menos H⁺`,
          ],
        ]}
      />
      <div className="linha-btns" style={{ marginTop: 10 }}>
        <button className="btn" onClick={() => setPH(Math.max(0, Math.round((pH - 1) * 10) / 10))} disabled={pH < 1}>
          pH − 1
        </button>
        <button className="btn" onClick={() => setPH(Math.min(14, Math.round((pH + 1) * 10) / 10))} disabled={pH > 13}>
          pH + 1
        </button>
      </div>
      <p className="secundario esc-nota">Cada unidade de pH a mais divide [H⁺] por 10.</p>
    </Cartao>
  )

  return (
    <>
      <Duas grafico={grafico} lateral={lateral} />
      <div className="esc-baixo">
        <Explora
          perguntas={[
            {
              pergunta: <p>Com o eixo linear, onde ficam quase todas as substâncias?</p>,
              opcoes: ['Espalhadas ao longo do eixo', 'Todas encostadas a 0, praticamente no mesmo ponto', 'No meio do eixo'],
              correta: 1,
              conclusao: (
                <p>
                  Ficam todas encostadas a 0: o limão tem 0,01 mol/L e o café 0,000 01 mol/L. Numa régua linear de 0 a 1 não se distinguem. Muda para o eixo
                  logarítmico: cada potência de 10 passa a ocupar o mesmo espaço e tudo fica legível.
                </p>
              ),
            },
            {
              pergunta: <p>O café tem pH 5 e a água pura pH 7. Quantas vezes é maior a concentração de H⁺ no café?</p>,
              opcoes: ['2 vezes', '20 vezes', '100 vezes'],
              correta: 2,
              conclusao: (
                <p>
                  <Tex>{'\\dfrac{10^{-5}}{10^{-7}} = 10^{2} = 100'}</Tex>. Uma diferença de 2 no pH corresponde a um fator de <Tex>{'10^2'}</Tex> na concentração.
                </p>
              ),
            },
            {
              pergunta: <p>Usa os botões pH + 1 e pH − 1. Quando o pH aumenta 1 unidade, a concentração de H⁺…</p>,
              opcoes: ['diminui 1 mol/L', 'é dividida por 10', 'é dividida por 2'],
              correta: 1,
              conclusao: (
                <p>
                  É dividida por 10: <Tex>{'10^{-(p+1)} = \\dfrac{10^{-p}}{10}'}</Tex>. Somar no pH corresponde a multiplicar (ou dividir) na concentração: é a regra{' '}
                  <Tex>{'\\log(a \\times b) = \\log a + \\log b'}</Tex> a funcionar.
                </p>
              ),
            },
          ]}
        />
        <DesafioPH />
      </div>
    </>
  )
}

const MANTISSAS = [1.5, 2, 2.5, 3.2, 4, 5, 6.3, 8]

function DesafioPH() {
  const gera = () => ({ m: MANTISSAS[Math.floor(Math.random() * MANTISSAS.length)], k: 2 + Math.floor(Math.random() * 11) })
  const [q, setQ] = useState({ m: 3.2, k: 5 })
  const [txt, setTxt] = useState('')
  const H = q.m * Math.pow(10, -q.k)
  const certo = pHdeH(H)
  return (
    <Desafio
      titulo="Desafio: qual é o pH?"
      onNovo={() => {
        setQ(gera())
        setTxt('')
      }}
      verificar={() => {
        const v = lerNumero(txt)
        if (v === null) return { ok: false, dica: 'Escreve um número (por exemplo 4,25).' }
        if (Math.abs(v - certo) < 0.015) return { ok: true, dica: `pH = −log(${fmtSig(H)}) ≈ ${fmt(certo, 2)}. Está entre ${q.k - 1} e ${q.k}, como esperado.` }
        if (Math.abs(v + certo) < 0.015) return { ok: false, dica: 'Atenção ao sinal: o pH é o simétrico do logaritmo.' }
        if (v < q.k - 1 || v > q.k) return { ok: false, dica: `[H⁺] está entre ${potencia10(-q.k)} e ${potencia10(-(q.k - 1))}, por isso o pH está entre ${q.k - 1} e ${q.k}.` }
        return { ok: false, dica: 'Estás perto. Calcula −log[H⁺] com mais cuidado (2 casas decimais).' }
      }}
    >
      <p>
        Uma solução tem <Tex>{`[\\text{H}^+] = ${fmtTex(q.m, 1)} \\times 10^{-${q.k}}\\ \\text{mol/L}`}</Tex>. Qual é o pH, com duas casas decimais? Podes usar a
        calculadora, ou procurar com o seletor de pH.
      </p>
      <Campo rotulo="pH =" valor={txt} onChange={setTxt} />
    </Desafio>
  )
}
