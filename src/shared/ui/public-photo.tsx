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
        src="/images/portada-movil-ia.jpg"
        alt="Una mujer sonríe mientras usa su teléfono móvil junto a la ventana de su casa."
        fill
        sizes={wide ? '(max-width: 767px) 100vw, 87vw' : '(max-width: 767px) 100vw, 44vw'}
        preload={preload}
      />
    </div>
  )
}
