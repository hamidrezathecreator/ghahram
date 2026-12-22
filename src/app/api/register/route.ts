import { setTimeout } from "node:timers/promises";
import { authorize } from "@/lib/auth";
import { saveSubscription } from "@/lib/kv";
import { deliver, parseSubscription } from "@/lib/push";
import { readObject, result } from "@/lib/requests";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const rejected = authorize(request, process.env.REGISTER_SECRET);
  if (rejected) return rejected;
  const body = await readObject(request);
  if (!body) return result(400);

  if ("test" in body) {
    const { delaySeconds } = body;
    if (body.test !== true || typeof delaySeconds !== "number" ||
        !Number.isInteger(delaySeconds) || delaySeconds < 0 || delaySeconds > 20) return result(400);
    if (delaySeconds) await setTimeout(delaySeconds * 1000);
    return result(await deliver("این یه اعلان آزمایشیه."));
  }

  const subscription = parseSubscription(body.subscription);
  if (!subscription) return result(400);
  try {
    await saveSubscription(subscription);
    return result(200);
  } catch {
    return result(502);
  }
}
