self.addEventListener("push", (event) => {
  const fallback = "قهرم 🥺";
  let payload = null;
  try {
    payload = event.data?.json();
  } catch {}

  event.waitUntil(self.registration.showNotification(
    typeof payload?.title === "string" ? payload.title : fallback,
    {
      body: typeof payload?.body === "string" ? payload.body : fallback,
      icon: "/icons/icon-192.png",
    },
  ));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const home = new URL("/", self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const existing = windows.find((client) => client.url === home);
    if (existing) await existing.focus();
    else await self.clients.openWindow(home);
  })());
});
