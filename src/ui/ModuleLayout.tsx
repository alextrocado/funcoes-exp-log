import { useState } from 'react'
import type { ReactNode } from 'react'
import type { ModuloMeta } from '../modules/registry'
import { MODULOS } from '../modules/registry'
import { SITE_URL } from '../config'
import { ModalQr } from './QrCode'
import { Link } from 'react-router-dom'

export function ModuleLayout({ meta, children }: { meta: ModuloMeta; children: ReactNode }) {
  const [ae, setAe] = useState(false)
  const [qr, setQr] = useState(false)
  const url = `${SITE_URL}/m/${meta.slug}`
  const i = MODULOS.findIndex(m => m.slug === meta.slug)
  const ant = MODULOS[i - 1]
  const seg = MODULOS[i + 1]
  return (
    <main className="modulo">
      <header className="mod-cab">
        <div className="mod-num">{meta.n}</div>
        <div>
          <h1>{meta.titulo}</h1>
          <p className="secundario">{meta.tema} · {meta.resumo}</p>
        </div>
        <div className="acoes">
          <button className="btn-icone" aria-pressed={ae} onClick={() => setAe(v => !v)}>
            AE 2023
          </button>
          <button className="btn-icone" onClick={() => setQr(true)}>
            QR
          </button>
        </div>
      </header>
      {ae && (
        <section className="ae-painel" aria-label="Aprendizagens Essenciais">
          <h3>Objetivos de aprendizagem</h3>
          <ul>
            {meta.ae.descritores.map((d, k) => (
              <li key={k}>{d}</li>
            ))}
          </ul>
          {meta.ae.acoes.length > 0 && (
            <>
              <h3>Ações estratégicas de ensino</h3>
              <ul>
                {meta.ae.acoes.map((d, k) => (
                  <li key={k}>{d}</li>
                ))}
              </ul>
            </>
          )}
          <div className="fonte">Aprendizagens Essenciais de Matemática A, 12.º ano (janeiro de 2023).</div>
        </section>
      )}
      {children}
      <nav className="linha-btns secundario" style={{ marginTop: 28, justifyContent: 'space-between' }}>
        {ant ? <Link className="btn" to={`/m/${ant.slug}`}>← {ant.n}. {ant.titulo}</Link> : <span />}
        {seg ? <Link className="btn" to={`/m/${seg.slug}`}>{seg.n}. {seg.titulo} →</Link> : <span />}
      </nav>
      {qr && <ModalQr url={url} titulo={`${meta.n}. ${meta.titulo}`} onFechar={() => setQr(false)} />}
    </main>
  )
}
