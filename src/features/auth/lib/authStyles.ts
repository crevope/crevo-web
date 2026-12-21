/**
 * Shared style tokens for the auth feature's plain (non-RHF) form inputs.
 *
 * Extracted out of `LoginForm.tsx` so it can be imported by sibling
 * components (`TwoFactorChallenge`, `TwoFactorSetup`) without pulling in the
 * whole `LoginForm` module — importing a component file just for a string
 * constant created a circular import (LoginForm -> TwoFactorChallenge ->
 * LoginForm) that would have become a 3-way cycle once TwoFactorSetup also
 * needed it. This module has no component/React dependency, so it can't be
 * part of any cycle.
 */
export const inputCls =
  'w-full px-5 py-3 rounded-lg border border-brand-border bg-white dark:bg-brand-surface text-brand-text text-[0.95rem] placeholder-gray-400 dark:placeholder-brand-text-muted focus:outline-none focus:border-brand-primary dark:focus:border-brand-secondary focus:ring-[3px] focus:ring-brand-primary/10 dark:focus:ring-brand-secondary/15 transition-all'
