// Dies ist ein minimalistischer Service Worker für PWA-Offline-Unterstützung und Push-Events

self.addEventListener('install', (event) => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  self.clients.claim()
})

// Beispiel für Push-Benachrichtigung (falls du FCM oder eigene Pushes nutzt)
self.addEventListener('push', (event) => {
  const data = event.data?.json() || {}
  const title = data.title || 'Neue Benachrichtigung'
  const options = {
    body: data.body,
    icon: '/icon-192.png',
    data: data.url ? { url: data.url } : undefined
  }
  event.waitUntil(self.registration.showNotification(title, options))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = event.notification.data?.url || '/'
  event.waitUntil(clients.openWindow(url))
})