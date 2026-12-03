import { Link } from 'react-router-dom'
import { MODULOS } from '../modules/registry'
import type { ModuloMeta } from '../modules/registry'

function Mini({ f }: { f: (x: number) => number }) {
  const W = 300
  const H = 120
  const X0 = -3
  const X1 = 4
  const Y0 = -1
  const Y1 = 4.5
  const tx = (x: number) => ((x - X0) / (X1 - X0)) * W
  const ty = (y: number) => H - ((y - Y0) / (Y1 - Y0)) * H
  let d = ''
  let dentro = false
  for (let i = 0; i <= 200; i++) {
    const x = X0 + ((X1 - X0) * i) / 200
    const y = f(x)
    if (!Number.isFinite(y) || y < Y0 - 2 || y > Y1 + 2) {
      dentro = false
      continue
    }
    d += (dentro ? 'L' : 'M') + tx(x).toFixed(1) + ',' + ty(y).toFixed(1)
    dentro = true
  }
  return (
    <svg className="mini" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
      <line x1={0} x2={W} y1={ty(0)} y2={ty(0)} stroke="var(--border)" strokeWidth={1.5} />
      <line x1={tx(0)} x2={tx(0)} y1={0} y2={H} stroke="var(--border)" strokeWidth={1.5} />
      <path d={d} fill="none" stroke="var(--azul)" strokeWidth={3.5} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

function CartaoModulo({ m }: { m: ModuloMeta }) {
  return (
    <Link className="cartao-mod" to={`/m/${m.slug}`}>
      <Mini f={m.mini} />
      <div className="corpo">
        <div className="n">APP {m.n}</div>
        <h3>{m.titulo}</h3>
        <p>{m.resumo}</p>
      </div>
    </Link>
  )
}

export default function Home() {
  const temas = [...new Set(MODULOS.map(m => m.tema))]
  return (
    <main className="inicio">
      <section className="heroi">
        <svg className="fundo" viewBox="0 0 200 120" aria-hidden>
          <path d="M0,115 C60,112 110,95 140,60 S180,5 200,0" fill="none" stroke="white" strokeWidth="3" />
          <path d="M0,0 C20,5 60,8 60,60 S140,112 200,115" fill="none" stroke="rgb(255,180,80)" strokeWidth="3" />
        </svg>
        <h1>Funções exponenciais e logarítmicas</h1>
        <p>Oito apps para explorar, manipular e descobrir: arrasta, muda parâmetros, faz conjeturas e confirma-as. Feitas para a aula (modo projetor) e para o telemóvel.</p>
        <div className="chips">
          <span>Matemática A · 12.º ano</span>
          <span>Aprendizagens Essenciais 2023</span>
          <span>Prof. Alexandre Trocado</span>
        </div>
      </section>
      {temas.map(t => (
        <div key={t}>
          <h2 className="grupo-titulo">{t}</h2>
          <div className="grelha-mods">
            {MODULOS.filter(m => m.tema === t).map(m => (
              <CartaoModulo key={m.slug} m={m} />
            ))}
          </div>
        </div>
      ))}
      <p className="rodape">Atalhos: <b>P</b> modo projetor · <b>F</b> ecrã inteiro · <b>← →</b> separadores.</p>
    </main>
  )
}
