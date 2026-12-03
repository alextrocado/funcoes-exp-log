import { useMemo, useState } from 'react'
import type { Janela } from '../../../plot/Plot'
import { Plot } from '../../../plot/Plot'
import { Curva } from '../../../plot/primitives'
import { Desafio } from '../../../ui/Desafio'
import { Legenda } from '../../../ui/Cartao'
import { Tex } from '../../../ui/Tex'
import { avaliar, avaliarTentativa, gerarAlvo } from './familia'
import type { Params, TipoFamilia } from './familia'
import { lerNumero, perto } from './texto'
import { GraficoFamilia, PainelParametros, texFamilia } from './LabFamilia'
import { Grelha, Segmentado } from './ui'

type Modo = 'sliders' | 'expressao'
const novaSemente = () => 1 + Math.floor(Math.random() * 1e6)
const INICIO: Params = { a: 2, b: 1, c: 0, d: 0 }

/** Desafio "Acerta no gráfico": ajustar os parâmetros (ou escrever a expressão) até coincidir com o alvo. */
export function DesafioAlvo({ tipo, view }: { tipo: TipoFamilia; view: Janela }) {
  const [seed, setSeed] = useState(novaSemente)
  const alvo = useMemo(() => gerarAlvo(tipo, seed), [tipo, seed])
  const fAlvo = useMemo(() => (x: number) => avaliar(tipo, alvo, x), [tipo, alvo])
  const [modo, setModo] = useState<Modo>('sliders')
  const [p, setP] = useState<Params>(INICIO)
  const [txt, setTxt] = useState({ a: '', b: '', c: '', d: '' })
  const [tentativa, setTentativa] = useState<Params | null>(null)
  const [resolvido, setResolvido] = useState(false)
  const [certos, setCertos] = useState(0)

  const verificar = () => {
    let q: Params
    if (modo === 'sliders') q = p
    else {
      const [a, b, c, d] = (['a', 'b', 'c', 'd'] as const).map(k => lerNumero(txt[k]))
      if (a === null || b === null || c === null || d === null)
        return { ok: false, dica: 'Preenche os quatro parâmetros (podes usar vírgula decimal, frações como 1/2 e a letra e).' }
      if (a <= 0 || perto(a, 1)) return { ok: false, dica: 'A base tem de ser positiva e diferente de 1.' }
      if (perto(b, 0)) return { ok: false, dica: 'Com b = 0 a função seria constante: b tem de ser diferente de 0.' }
      q = { a, b, c, d }
      setTentativa(q)
    }
    const v = avaliarTentativa(tipo, q, alvo)
    if (v.ok && !resolvido) {
      setResolvido(true)
      setCertos(n => n + 1)
    }
    return v
  }
  const novo = () => {
    setSeed(s => s + 1 + Math.floor(Math.random() * 997))
    setTentativa(null)
    setResolvido(false)
    setTxt({ a: '', b: '', c: '', d: '' })
  }
  const mostrado = modo === 'sliders' ? p : tentativa
  const campo = (k: 'a' | 'b' | 'c' | 'd') => (
    <input aria-label={`parâmetro ${k}`} inputMode="text" placeholder={k} value={txt[k]} onChange={e => setTxt({ ...txt, [k]: e.target.value })} />
  )

  return (
    <Grelha
      graf={
        <>
          {mostrado ? (
            <GraficoFamilia tipo={tipo} p={mostrado} setP={modo === 'sliders' ? setP : undefined} arrastavel={modo === 'sliders'} view={view} notaveis={false}>
              <Curva f={fAlvo} cor="var(--rosa)" espessura={9} opacidade={0.3} />
            </GraficoFamilia>
          ) : (
            <Plot view={view} altura={470} ariaLabel="Gráfico-alvo">
              <Curva f={fAlvo} cor="var(--rosa)" espessura={5} opacidade={0.75} />
            </Plot>
          )}
          <Legenda itens={[['var(--rosa)', 'gráfico-alvo'], ['var(--azul)', modo === 'sliders' ? 'o teu gráfico' : 'a tua expressão (depois de verificar)']]} />
        </>
      }
      ctrl={
        <Desafio titulo="Acerta no gráfico" verificar={verificar} onNovo={novo}>
          <p style={{ marginTop: 0 }}>
            O gráfico rosa é de uma função <Tex>{tipo === 'exp' ? 'f(x)=b\\cdot a^{x-c}+d' : 'f(x)=b\\,\\log_a(x-c)+d'}</Tex>. Descobre os parâmetros.
          </p>
          <Segmentado
            largo
            rotulo="Modo do desafio"
            itens={[
              { id: 'sliders', texto: 'Ajustar os cursores' },
              { id: 'expressao', texto: 'Escrever a expressão' },
            ]}
            valor={modo}
            onChange={m => {
              setModo(m)
              setTentativa(null)
            }}
          />
          {modo === 'sliders' ? (
            <>
              <div className="lab-expr" style={{ marginTop: 12 }}>
                <Tex>{`f(x)=${texFamilia(tipo, p)}`}</Tex>
              </div>
              <PainelParametros tipo={tipo} p={p} setP={setP} />
            </>
          ) : (
            <>
              <div className="formula-entrada" aria-label="Expressão da função">
                <span>f(x) =</span>
                {campo('b')}
                <span>·</span>
                {tipo === 'exp' ? (
                  <>
                    {campo('a')}
                    <span className="exp-sup">
                      x − {campo('c')}
                    </span>
                  </>
                ) : (
                  <>
                    <span>log</span>
                    <span className="log-sub">{campo('a')}</span>
                    <span>(x −</span>
                    {campo('c')}
                    <span>)</span>
                  </>
                )}
                <span>+</span>
                {campo('d')}
              </div>
              <p className="secundario" style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
                Lê o gráfico: a assíntota dá {tipo === 'exp' ? 'd' : 'c'}; depois usa pontos com coordenadas fáceis de ler. Podes escrever 1/2 ou e.
              </p>
            </>
          )}
          {resolvido && (
            <p className="destaque">
              O gráfico-alvo era <Tex>{`f(x)=${texFamilia(tipo, alvo)}`}</Tex>.
            </p>
          )}
          <p className="placar">Gráficos acertados nesta sessão: {certos}</p>
        </Desafio>
      }
    />
  )
}
