'use client'
import { useEffect } from 'react'
import { useSearchParams, usePathname, useRouter } from 'next/navigation'
import { MessageCircle } from 'lucide-react'
import { useChatStore } from '../model/useChatStore'
import { ChatPanel } from './ChatPanel'

/**
 * Floating action button anchored to the bottom-right + the slide-up
 * panel mounted alongside it. Always rendered on private routes; the
 * panel gates its own visibility via `useChatStore.isPanelOpen` so this
 * file just toggles the launcher and lets the panel do its own thing.
 *
 * The badge surfaces the unread count from agent messages received while
 * the panel was closed. SYSTEM messages (welcome, close notice) don't
 * count — only actual support replies.
 *
 * Deep-link: when the URL carries `?chat=open`, auto-open the panel on
 * mount and strip the param from the URL so a refresh doesn't re-open
 * after the user has explicitly closed it. Used by the FCM push
 * notification's `data.url` so a tap on the OS notification lands the
 * user inside the conversation, not just on the dashboard with a
 * closed widget.
 */
export function ChatWidget() {
  return (
    <>
      <DeepLinkAutoOpen />
      <ChatLauncherButton />
      <ChatPanel />
    </>
  )
}

function DeepLinkAutoOpen() {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const openPanel = useChatStore((s) => s.openPanel)

  useEffect(() => {
    if (searchParams?.get('chat') !== 'open') return

    void openPanel()

    // Strip the param so a refresh doesn't re-trigger and so back-button
    // navigation doesn't re-open after the user explicitly closes. Use
    // router.replace (not push) to avoid polluting the history stack.
    const next = new URLSearchParams(searchParams.toString())
    next.delete('chat')
    next.delete('conv') // future-proof: backend may add conv id later
    const qs = next.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname)
  }, [searchParams, openPanel, pathname, router])

  return null
}

function ChatLauncherButton() {
  const isPanelOpen = useChatStore((s) => s.isPanelOpen)
  const togglePanel = useChatStore((s) => s.togglePanel)
  const unreadInPanel = useChatStore((s) => s.unreadInPanel)

  // Hidden when the panel is open: it lives at the same anchor and its
  // close button serves the same purpose; rendering both is visual noise.
  if (isPanelOpen) return null

  return (
    <button
      type="button"
      onClick={() => void togglePanel()}
      aria-label={
        unreadInPanel > 0
          ? `Abrir chat de soporte (${unreadInPanel} mensajes nuevos)`
          : 'Abrir chat de soporte'
      }
      className="
        fixed bottom-5 right-5 z-40
        h-14 w-14 rounded-full
        bg-brand-secondary text-brand-on-secondary
        flex items-center justify-center
        shadow-xl shadow-brand-primary/30
        hover:bg-brand-secondary-hover hover:scale-105
        active:scale-95
        transition-all duration-150
        focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-secondary/40
      "
    >
      <MessageCircle className="h-6 w-6" aria-hidden="true" />
      {unreadInPanel > 0 && (
        <span
          aria-hidden="true"
          className="
            absolute -top-1 -right-1
            min-w-[22px] h-[22px] px-1.5
            rounded-full bg-brand-accent text-brand-primary
            text-[11px] font-bold
            flex items-center justify-center
            border-2 border-brand-card dark:border-brand-surface
          "
        >
          {unreadInPanel > 9 ? '9+' : unreadInPanel}
        </span>
      )}
    </button>
  )
}
