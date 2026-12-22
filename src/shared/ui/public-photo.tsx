import Image from 'next/image'
import styles from './public-presentation.module.css'

export function PublicPhoto({
  wide = false,
  preload = false,
}: {
  wide?: boolean
  preload?: boolean
}) {
  return (
    <div className={`${styles.photo} ${wide ? styles.widePhoto : ''}`}>
      <Image
        src="/images/pacasmayo-market-source.jpg"
        alt="Dos vendedoras preparan comida en un puesto de mercado en Pacasmayo, Perú."
        fill
        sizes={wide ? '(max-width: 767px) 100vw, 87vw' : '(max-width: 767px) 100vw, 44vw'}
        preload={preload}
      />
    </div>
  )
}
