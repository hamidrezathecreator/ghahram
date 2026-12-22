import "server-only";
import webPush from "web-push";
import { getSubscription, removeSubscription } from "./kv";
import { isObject } from "./requests";

const title = "قهرم 🥺";

export function parseSubscription(value: unknown): webPush.PushSubscription | null {
  if (!isObject(value) || typeof value.endpoint !== "string" || !isObject(value.keys)) return null;
  const { p256dh, auth } = value.keys;
  if (typeof p256dh !== "string" || !/^[\w-]{87}$/.test(p256dh)) return null;
  if (typeof auth !== "string" || !/^[\w-]{22}$/.test(auth)) return null;

  let endpoint: URL;
  try {
    endpoint = new URL(value.endpoint);
  } catch {
    return null;
  }
  const host = endpoint.hostname;
  if (endpoint.protocol !== "https:" || endpoint.port || endpoint.username || endpoint.password ||
      !(host === "fcm.googleapis.com" || host.endsWith(".notify.windows.com") ||
        host === "updates.push.services.mozilla.com")) return null;
  return { endpoint: endpoint.href, keys: { p256dh, auth } };
}

export async function deliver(message: string): Promise<200 | 409 | 502> {
  try {
    const stored = await getSubscription();
    if (!stored) return 409;
    const subscription = parseSubscription(stored);
    const { VAPID_SUBJECT, VAPID_PRIVATE_KEY, NEXT_PUBLIC_VAPID_PUBLIC_KEY } = process.env;
    if (!subscription || !VAPID_SUBJECT || !VAPID_PRIVATE_KEY || !NEXT_PUBLIC_VAPID_PUBLIC_KEY) return 502;

    try {
      await webPush.sendNotification(subscription, JSON.stringify({
        title,
        body: message.trim() ? message : title,
      }), {
        TTL: 86400,
        urgency: "high",
        timeout: 8000,
        vapidDetails: {
          subject: VAPID_SUBJECT,
          publicKey: NEXT_PUBLIC_VAPID_PUBLIC_KEY,
          privateKey: VAPID_PRIVATE_KEY,
        },
      });
      return 200;
    } catch (error) {
      if (!(error instanceof webPush.WebPushError) || ![404, 410].includes(error.statusCode)) return 502;
      const current = await getSubscription();
      if (current?.endpoint === stored.endpoint &&
          current.keys.p256dh === stored.keys.p256dh && current.keys.auth === stored.keys.auth) {
        await removeSubscription();
      }
      return 409;
    }
  } catch {
    return 502;
  }
}
