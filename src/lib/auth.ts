import "server-only";
import { timingSafeEqual } from "node:crypto";

export function authorize(request: Request, secret: string | undefined) {
  if (!secret) return Response.json({ ok: false }, { status: 502 });

  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return Response.json({ ok: false }, { status: 401 });
  }
}
