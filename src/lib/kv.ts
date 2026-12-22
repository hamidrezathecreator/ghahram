import "server-only";
import type { PushSubscription } from "web-push";

async function callKV(method: "GET" | "PUT" | "DELETE", subscription?: PushSubscription) {
  const { CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_KV_NAMESPACE_ID, CLOUDFLARE_API_TOKEN } = process.env;
  if (!CLOUDFLARE_ACCOUNT_ID || !CLOUDFLARE_KV_NAMESPACE_ID || !CLOUDFLARE_API_TOKEN) {
    throw new Error("KV is not configured");
  }

  const url = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(CLOUDFLARE_ACCOUNT_ID)}/storage/kv/namespaces/${encodeURIComponent(CLOUDFLARE_KV_NAMESPACE_ID)}/values/device:android`;
  const response = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`,
      ...(subscription ? { "Content-Type": "application/json" } : {}),
    },
    body: subscription ? JSON.stringify(subscription) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (response.status === 404 && method !== "PUT") return null;
  if (!response.ok) throw new Error("KV request failed");
  return response;
}

export async function getSubscription(): Promise<PushSubscription | null> {
  const response = await callKV("GET");
  return response ? await response.json() : null;
}

export async function saveSubscription(subscription: PushSubscription) {
  await callKV("PUT", subscription);
}

export async function removeSubscription() {
  await callKV("DELETE");
}
