"use client";

import { type FormEvent, useRef, useState } from "react";

function publicKey() {
  const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (!key) throw new Error("Missing VAPID key");
  const base64 = key.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(key.length / 4) * 4, "=");
  return Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
}

async function request(code: string, body: unknown) {
  return fetch("/api/register", {
    method: "POST",
    headers: { Authorization: `Bearer ${code.trim()}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function Receiver() {
  const [code, setCode] = useState("");
  const [delay, setDelay] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const locked = useRef(false);

  async function run(test: boolean) {
    if (!code.trim() || locked.current) return;
    locked.current = true;
    setBusy(true);
    setStatus(test && delay ? "اعلان تا ۲۰ ثانیه دیگه ارسال می‌شه." : "");
    try {
      if (!test && !("serviceWorker" in navigator && "PushManager" in window && "Notification" in window)) {
        setStatus("این مرورگر از اعلان پشتیبانی نمی‌کنه.");
        return;
      }

      let response: Response;
      if (test) {
        response = await request(code, { test: true, delaySeconds: delay ? 20 : 0 });
      } else {
        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
          setStatus("اجازهٔ اعلان داده نشد. تنظیمات مرورگر رو بررسی کن.");
          return;
        }
        await navigator.serviceWorker.register("/sw.js", { scope: "/setup" });
        const registration = await navigator.serviceWorker.ready;
        const existing = await registration.pushManager.getSubscription();
        const key = publicKey();
        if (existing) {
          const previousKey = existing.options.applicationServerKey;
          const sameKey = previousKey && new Uint8Array(previousKey).length === key.length &&
            new Uint8Array(previousKey).every((byte, index) => byte === key[index]);
          if (!sameKey) await existing.unsubscribe();
        }
        const subscription = (await registration.pushManager.getSubscription()) ??
          (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }));
        response = await request(code, { subscription: subscription.toJSON() });
      }

      if (response.ok) {
        setStatus(test ? "اعلان آزمایشی فرستاده شد." : "اعلان فعال شد. ممکنه آماده شدنش یک دقیقه یا بیشتر طول بکشه.");
      } else if (response.status === 401) {
        setStatus("کد درست نیست.");
      } else if (response.status === 409) {
        setStatus("گوشی هنوز آماده نیست. اعلان رو فعال کن و کمی صبر کن.");
      } else {
        setStatus(test ? "اعلان آزمایشی نرفت. دوباره امتحان کن." : "ثبت اعلان انجام نشد. دوباره امتحان کن.");
      }
    } catch {
      setStatus(test ? "اعلان آزمایشی نرفت. دوباره امتحان کن." : "ثبت اعلان انجام نشد. دوباره امتحان کن.");
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(false);
  }

  return (
    <form className="form-stack" onSubmit={register}>
      <label className="field">
        کد فعال‌سازی
        <input type="password" value={code} onChange={(event) => setCode(event.target.value)}
          placeholder="کدت رو وارد کن" required autoComplete="off" disabled={busy} />
      </label>
      <button className="primary" disabled={busy || !code.trim()}>فعال کردن اعلان</button>
      <div className="test-row">
        <button className="secondary" type="button" disabled={busy || !code.trim()}
          onClick={() => void run(true)}>اعلان آزمایشی</button>
        <label className="delay">
          <input type="checkbox" checked={delay} onChange={(event) => setDelay(event.target.checked)} disabled={busy} />
          ۲۰ ثانیه بعد
        </label>
      </div>
      <p className="status" role="status">{status}</p>
    </form>
  );
}
