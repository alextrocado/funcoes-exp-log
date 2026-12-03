import { logProps } from '../../math/logFamily'
import { fmtTex } from '../../math/format'
import { aproxTex, baseTex, coefTex, fracTex, intervaloTex, logTex, perto, pontoTex, somaTex, texLog } from '../laboratorio/partilhado/texto'
import type { Params } from '../laboratorio/partilhado/texto'
import type { Linha } from '../laboratorio/descricaoExp'

export type DescricaoLog = {
  expressao: string
  dominio: Linha
  contradominio: Linha
  assintota: Linha
  zero: Linha
  oy: Linha
  monotonia: Linha
  limC: Linha
  limMais: Linha
}

/** Propriedades de f(x) = b·logₐ(x−c) + d em notação portuguesa (TeX), sem NaN nem Infinity. */
export function descricaoLog(p: Params): DescricaoLog {
  const { a, b, c, d } = p
  const expressao = `f(x)=${texLog(p)}`
  const cT = fmtTex(c, 2)
  const dominio: Linha = { tex: `D_f=${intervaloTex(c, Infinity)}`, nota: 'x − c > 0 ⇔ x > c' }
  const limC = (v: number) => `\\lim_{x\\to ${perto(c, 0) ? '0' : cT}^{+}} f(x)=${fmtTex(v, 2)}`
  const limM = (v: number) => `\\lim_{x\\to +\\infty} f(x)=${fmtTex(v, 2)}`
  if (perto(a, 1) || perto(b, 0)) {
    const nota = perto(a, 1) ? 'Não existe logaritmo de base 1 (1ʸ = 1 para todo o y): a base tem de ser diferente de 1.' : 'Com b = 0 a função é constante em D_f.'
    return {
      expressao,
      dominio,
      contradominio: { tex: perto(a, 1) ? '\\text{—}' : `\\{${fmtTex(d, 2)}\\}`, nota },
      assintota: { tex: '\\text{—}' },
      zero: { tex: perto(b, 0) && perto(d, 0) && !perto(a, 1) ? '\\text{todos os } x\\in D_f' : '\\text{não tem zeros}' },
      oy: { tex: '\\text{—}' },
      monotonia: { tex: perto(a, 1) ? '\\text{—}' : '\\text{constante}' },
      limC: { tex: perto(a, 1) ? '\\text{—}' : limC(d) },
      limMais: { tex: perto(a, 1) ? '\\text{—}' : limM(d) },
    }
  }
  const pr = logProps(p)
  const z = pr.zero as number
  const cParte = perto(c, 0) ? '' : cT + '+'
  const oy: Linha =
    pr.intercecaoOy !== null
      ? {
          tex: `\\left(0,\\ ${coefTex(b, '\\,')}${logTex(a)}(${fmtTex(-c, 2)})${somaTex(d)}\\right)${aproxTex(pr.intercecaoOy).startsWith('=') ? '=' : '\\approx '}${pontoTex(0, pr.intercecaoOy)}`,
        }
      : { tex: '\\text{não interseta}', nota: perto(c, 0) ? 'c = 0: o eixo Oy é a assíntota (0 ∉ D_f).' : 'c > 0: 0 ∉ D_f.' }
  return {
    expressao,
    dominio,
    contradominio: { tex: "D'_f=\\mathbb{R}", nota: 'Toma todos os valores reais, como logₐ x.' },
    assintota: { tex: `x=${cT}`, nota: 'vertical, quando x → c⁺' },
    zero: { tex: `x=${cParte}${baseTex(a)}^{${fracTex(-d / b)}}${aproxTex(z)}`, nota: 'f(x) = 0 ⇔ logₐ(x − c) = −d/b ⇔ x = c + a^(−d/b): existe sempre.' },
    oy,
    monotonia: { tex: `\\text{${pr.monotonia} em } D_f`, nota: `${a > 1 ? 'a > 1' : '0 < a < 1'} e ${b > 0 ? 'b > 0' : 'b < 0'}` },
    limC: { tex: limC(pr.limDireitaC) },
    limMais: { tex: limM(pr.limMaisInf) },
  }
}
