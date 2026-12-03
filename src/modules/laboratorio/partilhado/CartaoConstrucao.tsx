import { Cartao } from '../../../ui/Cartao'
import { Tex } from '../../../ui/Tex'
import { N_PASSOS, passos } from './familia'
import type { Params, TipoFamilia } from './familia'
import type { Construcao } from './useConstrucao'
import { baseTex, logTex } from './texto'

/** Lista dos 4 passos da transformação, com animação e navegação passo a passo. */
export function CartaoConstrucao({ tipo, p, c }: { tipo: TipoFamilia; p: Params; c: Construcao }) {
  const ps = passos(tipo, p)
  const partida = tipo === 'exp' ? `y=${baseTex(p.a)}^{x}` : `y=${logTex(p.a)} x`
  const estado = (k: number) => (!c.ativo ? '' : k === c.etapa ? 'atual' : k < c.etapa ? 'feito' : '')
  return (
    <Cartao titulo={<>Do gráfico de <Tex>{tipo === 'exp' ? 'y=a^x' : 'y=\\log_a x'}</Tex> ao gráfico de f</>} etiqueta="transformações">
      <div className="linha-btns">
        <button className="btn primario" onClick={c.tocar} disabled={c.aCorrer}>
          ▶ Ver a transformação
        </button>
        <button className="btn" onClick={c.anterior} disabled={c.aCorrer || (c.ativo && c.etapa === 0)} aria-label="Passo anterior">
          ← Passo
        </button>
        <button className="btn" onClick={c.seguinte} disabled={c.aCorrer || (c.ativo && c.etapa === N_PASSOS)} aria-label="Passo seguinte">
          Passo →
        </button>
        {c.ativo && (
          <button className="btn" onClick={c.sair}>
            Fechar
          </button>
        )}
      </div>
      <ol className={'passos-lista' + (c.ativo ? '' : ' inativo')}>
        <li className={estado(0)}>
          <span className="num">0</span>
          <span className="tit">
            Partida <Tex>{partida}</Tex>
          </span>
          <span className="txt">O ponto {tipo === 'exp' ? '(0, 1)' : '(1, 0)'} (círculo vazio) vai ser levado até P.</span>
        </li>
        {ps.map((s, i) => (
          <li key={i} className={estado(i + 1) + (s.aplica ? '' : ' nao-aplica')}>
            <span className="num">{i + 1}</span>
            <span className="tit">
              {s.titulo} <Tex>{s.tex}</Tex>
            </span>
            <span className="txt">{s.texto}</span>
          </li>
        ))}
      </ol>
    </Cartao>
  )
}
