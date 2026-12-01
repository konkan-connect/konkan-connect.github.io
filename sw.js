// Notifications were undone (owner, 28 Oct 2026). Phones that took the notification helper from the site that day
// get this one, which removes itself. Keep this file for a few weeks, then delete it.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.registration.unregister()));
