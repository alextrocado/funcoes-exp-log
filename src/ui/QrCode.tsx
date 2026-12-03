import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

export function QrCode({ url, tamanho = 320 }: { url: string; tamanho?: number }) {
  const [src, setSrc] = useState('')
  useEffect(() => {
    QRCode.toDataURL(url, { width: tamanho, margin: 1, color: { dark: '#142046', light: '#ffffff' } }).then(setSrc)
  }, [url, tamanho])
  return src ? <img src={src} alt={`QR code para ${url}`} width={tamanho} height={tamanho} /> : null
}

export function ModalQr({ url, titulo, onFechar }: { url: string; titulo: string; onFechar: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onFechar])
  return (
    <div className="modal-fundo" onClick={onFechar}>
      <div className="modal" onClick={e => e.stopPropagation()} role="dialog" aria-label="QR code">
        <h2 style={{ marginTop: 0 }}>{titulo}</h2>
        <QrCode url={url} />
        <code>{url.replace('https://', '')}</code>
        <p>
          <button className="btn primario" onClick={onFechar}>
            Fechar
          </button>
        </p>
      </div>
    </div>
  )
}
