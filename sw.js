// 앱이 닫혀 있어도 알림을 받아 보여 주는 코드
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json().data || {}; } catch {}
  // 아이폰은 알림을 받고도 보여 주지 않으면 권한을 거두므로 항상 보여 준다
  e.waitUntil(self.registration.showNotification(d.title || '가계부', { body: d.body || '가계부를 확인해 주세요.', tag: d.tag, icon: 'icon-192.png' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(all => all[0] ? all[0].focus() : clients.openWindow('./')));
});
