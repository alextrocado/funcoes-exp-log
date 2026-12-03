import type { ReactNode } from 'react'

export function Cartao({ titulo, etiqueta, children, className }: { titulo?: ReactNode; etiqueta?: string; children: ReactNode; className?: string }) {
  return (
    <section className={'cartao ' + (className ?? '')}>
      {titulo && (
        <h2>
          {titulo}
          {etiqueta && <span className="etiqueta">{etiqueta}</span>}
        </h2>
      )}
      {children}
    </section>
  )
}

/** Disposição gráfico + painel lateral (uma coluna no telemóvel). */
export function Duas({ grafico, lateral }: { grafico: ReactNode; lateral: ReactNode }) {
  return (
    <div className="duas">
      <div className="pilha">{grafico}</div>
      <div className="pilha">{lateral}</div>
    </div>
  )
}

/** Tabela de propriedades: [rótulo, valor] (valor pode ser nó React). */
export function Propriedades({ linhas }: { linhas: [ReactNode, ReactNode][] }) {
  return (
    <table className="props">
      <tbody>
        {linhas.map(([k, v], i) => (
          <tr key={i}>
            <td>{k}</td>
            <td>{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function Legenda({ itens }: { itens: [string, ReactNode][] }) {
  return (
    <div className="legenda">
      {itens.map(([cor, txt], i) => (
        <span key={i}>
          <i style={{ background: cor }} />
          {txt}
        </span>
      ))}
    </div>
  )
}
