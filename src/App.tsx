import { Suspense, useEffect } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation, useParams } from 'react-router-dom'
import Home from './pages/Home'
import { porSlug } from './modules/registry'
import { ModuleLayout } from './ui/ModuleLayout'
import { ProjetorProvider, useProjetor, useTema } from './ui/Projetor'
import './styles/global.css'

function Topo() {
  const [projetor, alterna] = useProjetor()
  const [escuro, alternaTema] = useTema()
  return (
    <header className="topo">
      <Link to="/" className="marca">
        <img src="/favicon.svg" alt="" />
        <span>Exp &amp; Log</span>
      </Link>
      <span className="espaco" />
      <button className="btn-icone" aria-pressed={projetor} onClick={alterna} title="Modo projetor (P)">
        Projetor
      </button>
      <button className="btn-icone" aria-pressed={escuro} onClick={alternaTema} title="Tema escuro">
        {escuro ? 'Claro' : 'Escuro'}
      </button>
    </header>
  )
}

function PaginaModulo() {
  const { slug = '' } = useParams()
  const meta = porSlug(slug)
  useEffect(() => {
    document.title = meta ? `${meta.n}. ${meta.titulo} · Exp & Log` : 'Exp & Log'
  }, [meta])
  if (!meta)
    return (
      <main className="modulo">
        <h1>Página não encontrada</h1>
        <Link to="/">Voltar ao início</Link>
      </main>
    )
  const C = meta.Componente
  return (
    <ModuleLayout meta={meta}>
      <Suspense fallback={<p>A carregar…</p>}>
        <C />
      </Suspense>
    </ModuleLayout>
  )
}

function Rolar() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <ProjetorProvider>
      <BrowserRouter>
        <Rolar />
        <Topo />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/m/:slug" element={<PaginaModulo />} />
          <Route path="*" element={<PaginaModulo />} />
        </Routes>
      </BrowserRouter>
    </ProjetorProvider>
  )
}
