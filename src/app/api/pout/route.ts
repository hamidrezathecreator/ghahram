import { authorize } from "@/lib/auth";
import { deliver } from "@/lib/push";
import { readObject, result } from "@/lib/requests";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const rejected = authorize(request, process.env.SEND_SECRET);
  if (rejected) return rejected;
  const body = await readObject(request);
  if (!body || typeof body.message !== "string" || body.message.length > 200) return result(400);
  return result(await deliver(body.message));
}
