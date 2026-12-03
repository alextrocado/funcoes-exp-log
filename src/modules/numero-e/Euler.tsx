import { useState } from 'react'
import { Cartao, Duas } from '../../ui/Cartao'
import { Slider } from '../../ui/Slider'
import { Tex } from '../../ui/Tex'
import { fmt } from '../../math/format'
import { casasCertas, nParaCasas, serieEuler } from './matematica'

/** Termos da série em TeX: 1 + 1 + 1/2! + … + 1/k!. */
function termosTex(k: number): string {
  const t: string[] = []
  for (let i = 0; i <= k; i++) {
    if (k > 6 && i === 4) {
      t.push('\\cdots')
      i = k - 1
      continue
    }
    t.push(i === 0 ? '1' : `\\frac{1}{${i}!}`)
  }
  return t.join('+')
}

const FRACAO_CONTINUA =
  'e=2+\\cfrac{1}{1+\\cfrac{1}{2+\\cfrac{1}{1+\\cfrac{1}{1+\\cfrac{1}{4+\\cfrac{1}{1+\\cfrac{1}{1+\\cfrac{1}{6+\\cdots}}}}}}}}'

export default function Euler() {
  const [k, setK] = useState(4)
  const s = serieEuler(k)
  const c = casasCertas(s)
  const corte = c === 0 ? 1 : 2 + Math.min(c, 12)
  const txt = s.toFixed(12).replace('.', ',')

  const historia = (
    <Cartao titulo="Leonhard Euler (1707–1783) e o número e">
      <p style={{ marginTop: 0 }}>
        Euler nasceu em Basileia, na Suíça, e trabalhou em São Petersburgo e em Berlim. É um dos matemáticos mais produtivos de sempre: continuou a publicar mesmo depois de ficar cego. Muitas notações que usas
        vêm dele, como <Tex>{'f(x)'}</Tex> e <Tex>{'\\Sigma'}</Tex> para somas. Por isso, <Tex>{'e'}</Tex> chama-se <b>número de Euler</b>.
      </p>
      <ol className="ne-linha">
        <li>
          <span className="ano">1683</span>
          <span>
            Jacob Bernoulli estuda juros compostos e pergunta para onde tende <Tex>{'\\left(1+\\frac1n\\right)^n'}</Tex>. Mostra que o valor fica entre 2 e 3 (é o que viste no separador anterior).
          </span>
        </li>
        <li>
          <span className="ano">c. 1727</span>
          <span>
            Euler, com cerca de 20 anos, usa pela primeira vez a letra <Tex>{'e'}</Tex> para este número.
          </span>
        </li>
        <li>
          <span className="ano">1737</span>
          <span>
            Euler prova que <Tex>{'e'}</Tex> é <b>irracional</b>: não é uma fração de números inteiros, e por isso as suas casas decimais nunca terminam nem se repetem.
          </span>
        </li>
        <li>
          <span className="ano">1748</span>
          <span>
            No livro <i>Introductio in analysin infinitorum</i>, Euler faz o <b>primeiro estudo sistemático</b> de <Tex>{'e'}</Tex> e da função <Tex>{'e^x'}</Tex>, relaciona-os com os logaritmos naturais e calcula 23 casas
            decimais de <Tex>{'e'}</Tex>.
          </span>
        </li>
        <li>
          <span className="ano">1873</span>
          <span>
            Charles Hermite prova que <Tex>{'e'}</Tex> é ainda mais do que irracional: é <b>transcendente</b> (não é solução de nenhuma equação polinomial de coeficientes inteiros).
          </span>
        </li>
      </ol>
    </Cartao>
  )

  const lateral = (
    <>
      <Cartao titulo="A série de Euler">
        <p style={{ marginTop: 0 }}>
          Euler escreveu <Tex>{'e'}</Tex> como uma soma infinita:
        </p>
        <Tex bloco>{'e=1+\\frac{1}{1!}+\\frac{1}{2!}+\\frac{1}{3!}+\\frac{1}{4!}+\\cdots'}</Tex>
        <Slider rotulo="\text{número de termos depois do }1" valor={k} min={0} max={15} passo={1} onChange={v => setK(Math.round(v))} />
        <div style={{ overflowX: 'auto' }}>
          <Tex>{`${termosTex(k)}=`}</Tex>
        </div>
        <div className="ne-valor">
          <span className="certo">{txt.slice(0, corte)}</span>
          <span className="resto">{txt.slice(corte)}</span>
        </div>
        <p style={{ margin: 0, color: 'var(--muted)' }}>
          {c === 0 ? 'Ainda nenhuma casa decimal certa.' : `${c} ${c === 1 ? 'casa decimal certa' : 'casas decimais certas'}.`}
          {c >= 1 && (
            <>
              {' '}
              Com <Tex>{'\\left(1+\\frac1n\\right)^n'}</Tex> precisavas de <Tex>{'n'}</Tex> perto de {fmt(nParaCasas(c), 1)} para ter as mesmas casas certas.
            </>
          )}
        </p>
      </Cartao>
      <Cartao titulo="Porque é que e é irracional">
        <p style={{ marginTop: 0 }}>Euler escreveu <Tex>{'e'}</Tex> como uma fração contínua:</p>
        <div className="ne-cf">
          <Tex bloco>{FRACAO_CONTINUA}</Tex>
        </div>
        <p style={{ marginBottom: 0 }}>
          Os números <Tex>{'2;\\ 1,\\,2,\\,1,\\ 1,\\,4,\\,1,\\ 1,\\,6,\\,1,\\ \\ldots'}</Tex> seguem um padrão que <b>nunca acaba</b>. A fração contínua de um número racional acaba sempre ao fim de um número finito de passos.
          Logo, <Tex>{'e'}</Tex> não é racional.
        </p>
      </Cartao>
    </>
  )

  return <Duas grafico={historia} lateral={lateral} />
}
