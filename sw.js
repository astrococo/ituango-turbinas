// Red primero: la copia guardada solo se usa sin conexión. Nunca intercepta GitHub (datos privados).
const C = "turbinas-v1"; // (avisos al celular abajo)
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll(["./"])).catch(() => {})); });
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(C).then((c) => c.put(r, cp)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: true }).then((m) => m || caches.match("./"))));
});

// Avisos al celular (6-dic-2026): alertas críticas con la app cerrada. Las envía la función
// «avisos» de Supabase; el contenido llega cifrado y solo este equipo lo puede leer.
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { texto: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.titulo || "Turbinas Ituango", {
    body: d.texto || "", tag: d.etiqueta || "ituango", renotify: true, requireInteraction: d.etiqueta !== "prueba",
    icon: "icono-192.png", badge: "icono-192.png", data: { url: d.url || "./#tablero" },
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "./#tablero", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => {
    const abierta = cs.find((c) => c.url.startsWith(self.registration.scope));
    if (abierta) return abierta.focus().then((c) => (c && c.navigate ? c.navigate(url) : null));
    return self.clients.openWindow(url);
  }));
});
