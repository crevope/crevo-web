import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LandingFooter } from '@/shared/ui/landing-footer'

describe('LandingFooter', () => {
  it('shows the Ekcora credit only when asked to', () => {
    const { rerender } = render(<LandingFooter />)
    expect(screen.queryByRole('link', { name: 'Sitio web por Ekcora' })).toBeNull()

    rerender(<LandingFooter showCredit />)
    expect(screen.getByRole('link', { name: 'Sitio web por Ekcora' }).getAttribute('href')).toBe(
      'https://ekcora.com',
    )
  })
})
