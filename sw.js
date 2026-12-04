/* ═══════════════════════════════════════════════════════════════
   Siraj SW — Minimal (فقط برای نصب PWA بدون تداخل با fetch)
   ═══════════════════════════════════════════════════════════════ */
const VERSION = '2.6.1';
const CACHE = 'siraj-v' + VERSION;

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k.startsWith('siraj-v') && k !== CACHE)
            .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

/* ★ هیچ fetch listener ای وجود نداره — مرورگر همه درخواست‌ها (API و فایل‌ها) را مستقیم ارسال می‌کند */

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const c of list) {
        if (c.url.indexOf(self.location.origin) === 0 && 'focus' in c) return c.focus();
      }
      if (clients.openWindow) return clients.openWindow('./');
    })
  );
});
