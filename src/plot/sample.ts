type Fn = (x: number) => number

export type Segmento = [number, number][]

/** Procura, por bissecção, a fronteira entre um x onde f é finita e um x onde não é. */
function fronteira(f: Fn, ok: number, mau: number): [number, number] {
  let a = ok
  let b = mau
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2
    if (Number.isFinite(f(m))) a = m
    else b = m
  }
  return [a, f(a)]
}

/**
 * Amostra f em [xMin, xMax] e devolve segmentos contínuos.
 * Parte em NaN/±∞ (fora do domínio) e em saltos verticais maiores do que 3 × alturaJanela
 * (assíntotas verticais). Junto a uma fronteira do domínio refina para a curva chegar ao bordo.
 */
export function amostrar(f: Fn, xMin: number, xMax: number, larguraPx: number, alturaJanela = Infinity): Segmento[] {
  const n = Math.max(50, Math.min(4000, Math.round(larguraPx * 2)))
  const dx = (xMax - xMin) / n
  const segs: Segmento[] = []
  let atual: Segmento = []
  let px = NaN
  let py = NaN
  const fecha = () => {
    if (atual.length > 1) segs.push(atual)
    atual = []
  }
  for (let i = 0; i <= n; i++) {
    const x = xMin + i * dx
    const y = f(x)
    const fin = Number.isFinite(y)
    const pfin = Number.isFinite(py)
    if (fin && i > 0 && !pfin && Number.isFinite(px)) {
      // entra no domínio: começa no bordo
      atual.push(fronteira(f, x, px))
    }
    if (!fin) {
      if (pfin) atual.push(fronteira(f, px, x))
      fecha()
    } else {
      if (pfin && Math.abs(y - py) > 3 * alturaJanela && Math.sign(y) !== Math.sign(py)) {
        fecha()
      }
      atual.push([x, y])
    }
    px = x
    py = y
  }
  fecha()
  return segs
}
