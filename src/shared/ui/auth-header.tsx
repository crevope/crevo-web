'use client'
import Link from 'next/link'
import { LandingThemeToggle } from './landing-theme-toggle'
import { Logo } from './Logo'

interface AuthHeaderProps {
  cta?: { label: string; href: string }
}

export function AuthHeader({ cta }: AuthHeaderProps) {
  return (
    <header className="w-full py-4 px-4 sm:px-8 lg:px-16 xl:px-20 flex justify-between items-center absolute top-0 left-0 z-50">
      <Link href="/" className="flex items-center text-brand-primary dark:text-white">
        <Logo size={32} />
      </Link>

      <div className="flex items-center gap-4 sm:gap-5">
        <LandingThemeToggle />
        <Link
          href="/preguntas-frecuentes"
          className="text-sm text-gray-500 dark:text-gray-400 hover:text-brand-primary dark:hover:text-brand-secondary transition-colors hidden md:block"
        >
          Ayuda
        </Link>
        {cta && (
          <>
            <div className="w-px h-4 bg-brand-border hidden md:block" />
            <Link
              href={cta.href}
              data-surface="dark"
              className="px-4 py-1.5 text-sm font-medium text-brand-primary dark:text-brand-secondary border border-brand-primary dark:border-brand-secondary rounded-lg hover:bg-brand-primary dark:hover:bg-brand-secondary hover:text-white dark:hover:text-brand-primary transition-all"
            >
              {cta.label}
            </Link>
          </>
        )}
      </div>
    </header>
  )
}
