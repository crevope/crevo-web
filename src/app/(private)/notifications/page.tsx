'use client'
import { portalCardCls } from '@/shared/ui'
import { useEffect, useMemo, useState } from 'react'
import { CheckCheck, Bell, BellOff } from 'lucide-react'
import { useNotificationStore } from '@/features/notifications'
import { NOTIFICATION_ICONS } from '@/entities/notification'
import { formatRelativeDate } from '@/shared/lib/utils'
import { Skeleton } from '@/shared/ui/skeleton'
import { Button } from '@/shared/ui/button'

const cardCls = portalCardCls

const PAGE_SIZE = 20

type Filter = 'all' | 'unread'

export default function NotificationsPage() {
  const { notifications, unreadCount, isLoading, load, markAsRead, markAllAsRead } =
    useNotificationStore()
  const [filter, setFilter] = useState<Filter>('all')
  const [visible, setVisible] = useState(PAGE_SIZE)

  useEffect(() => {
    load()
  }, [load])

  // Reset pagination when the filter flips so we don't leak rows from the
  // previous slice into the new subset.
  useEffect(() => {
    setVisible(PAGE_SIZE)
  }, [filter])

  // `notifications` can grow as the user marks items as read — that action
  // flips `isRead` in place, not the array length. `useMemo` avoids
  // re-computing the filter on every render of unrelated state.
  const filtered = useMemo(
    () => (filter === 'unread' ? notifications.filter((n) => !n.isRead) : notifications),
    [notifications, filter],
  )

  const slice = filtered.slice(0, visible)
  const hasMore = filtered.length > visible

  return (
    <div className="space-y-8 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-brand-primary dark:text-white mb-1 tracking-tight">
            Notificaciones
          </h1>
          {unreadCount > 0 ? (
            <p className="text-gray-500 dark:text-gray-400">
              Tienes{' '}
              <strong className="text-brand-primary dark:text-brand-secondary">
                {unreadCount}
              </strong>{' '}
              sin leer
            </p>
          ) : (
            <p className="text-gray-500 dark:text-gray-400">
              Estás al día con todas tus notificaciones
            </p>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllAsRead}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-brand-border text-gray-500 dark:text-gray-400 font-medium text-sm hover:bg-gray-50 dark:hover:bg-brand-surface transition-colors"
          >
            <CheckCheck className="h-4 w-4" aria-hidden="true" />
            Marcar todas como leídas
          </button>
        )}
      </div>

      {/* Filter chips — pure client-side segmentation over the in-memory
          list. With PAGE_SIZE-capped rendering (see below) we keep the DOM
          tree light even when a long-tenured user has hundreds of
          notifications. */}
      {!isLoading && notifications.length > 0 && (
        <div
          className="flex items-center gap-2"
          role="tablist"
          aria-label="Filtro de notificaciones"
        >
          {[
            { id: 'all' as Filter, label: 'Todas', count: notifications.length },
            { id: 'unread' as Filter, label: 'Solo no leídas', count: unreadCount },
          ].map((chip) => {
            const active = filter === chip.id
            return (
              <button
                key={chip.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(chip.id)}
                className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors border ${
                  active
                    ? 'bg-brand-primary text-white border-brand-primary dark:bg-brand-secondary dark:text-brand-primary dark:border-brand-secondary'
                    : 'bg-white dark:bg-brand-card text-gray-600 dark:text-gray-400 border-brand-border hover:bg-gray-50 dark:hover:bg-brand-surface'
                }`}
              >
                {chip.label}
                <span
                  className={`ml-1.5 text-xs ${active ? 'opacity-80' : 'text-brand-text-muted'}`}
                >
                  {chip.count}
                </span>
              </button>
            )
          })}
        </div>
      )}

      {/* Unread count banner */}
      {unreadCount > 0 && filter === 'all' && (
        <div className={`${cardCls} p-4 flex items-center gap-4 border-l-2 border-l-brand-accent`}>
          <div className="w-10 h-10 rounded-full bg-brand-accent/10 flex items-center justify-center text-brand-accent shrink-0">
            <Bell className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-brand-primary dark:text-white font-medium text-sm">
              {unreadCount} notificación{unreadCount > 1 ? 'es' : ''} sin leer
            </p>
            <p className="text-gray-500 dark:text-gray-400 text-xs">
              Toca cada notificación para marcarla como leída
            </p>
          </div>
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <div className={`${cardCls} overflow-hidden divide-y divide-brand-border`}>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-start gap-4 p-5">
              <Skeleton className="w-10 h-10 rounded-xl shrink-0" />
              <div className="flex-1 space-y-2 pt-0.5">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
              <Skeleton className="h-3 w-10 shrink-0 mt-1" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className={`${cardCls} p-16 text-center`}>
          <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-brand-surface flex items-center justify-center mx-auto mb-5">
            <BellOff className="h-9 w-9 text-gray-400 dark:text-gray-500" aria-hidden="true" />
          </div>
          <h3 className="text-lg font-semibold text-brand-primary dark:text-white mb-2">
            {filter === 'unread' ? 'Nada sin leer' : 'Sin notificaciones'}
          </h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            {filter === 'unread'
              ? 'Estás al día. Cambia el filtro para ver el historial.'
              : 'Aquí aparecerán las alertas sobre tus préstamos y pagos.'}
          </p>
        </div>
      ) : (
        <>
          <div className={`${cardCls} overflow-hidden`}>
            <div className="divide-y divide-brand-border">
              {slice.map((n) => (
                <div
                  key={n.id}
                  onClick={() => !n.isRead && markAsRead(n.id)}
                  className={`flex items-start gap-4 p-5 cursor-pointer transition-colors
                    ${
                      !n.isRead
                        ? 'bg-brand-primary/3 dark:bg-brand-secondary/5 hover:bg-brand-primary/5 dark:hover:bg-brand-secondary/10'
                        : 'hover:bg-gray-50 dark:hover:bg-brand-surface'
                    }`}
                >
                  {/* Icon */}
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0
                    ${
                      !n.isRead
                        ? 'bg-brand-primary/5 dark:bg-brand-secondary/10'
                        : 'bg-gray-50 dark:bg-white/5'
                    }`}
                  >
                    {(() => {
                      // Un tipo que el backend aniada y aqui falte no deja el
                      // hueco gris de antes: cae en la campana.
                      const { icon: Icon, tone } = NOTIFICATION_ICONS[n.type] ?? {
                        icon: Bell,
                        tone: 'text-brand-text-muted',
                      }
                      return <Icon className={`h-5 w-5 ${tone}`} aria-hidden="true" />
                    })()}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <p
                        className={`text-sm leading-snug ${!n.isRead ? 'font-semibold text-brand-primary dark:text-white' : 'font-medium text-gray-700 dark:text-gray-300'}`}
                      >
                        {n.title}
                      </p>
                      <span className="text-xs text-brand-text-muted shrink-0 mt-0.5">
                        {formatRelativeDate(n.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                      {n.body}
                    </p>
                  </div>

                  {/* Unread dot */}
                  {!n.isRead && (
                    <div className="w-2.5 h-2.5 bg-brand-accent rounded-full shrink-0 mt-1.5" />
                  )}
                </div>
              ))}
            </div>
          </div>
          {hasMore && (
            <div className="flex justify-center">
              <Button
                type="button"
                variant="outline"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="border-brand-border"
              >
                Cargar más ({filtered.length - visible} restantes)
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
