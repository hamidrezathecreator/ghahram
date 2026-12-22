"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";

const storageKey = "ghahram:send-code";
const format = new Intl.NumberFormat("fa");

export function Sender() {
  const [code, setCode] = useState("");
  const [remembered, setRemembered] = useState(false);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [cooling, setCooling] = useState(false);
  const [status, setStatus] = useState("");
  const locked = useRef(false);
  const cooldown = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setCode(saved);
        setRemembered(true);
      }
    } catch {}
    setReady(true);
    return () => clearTimeout(cooldown.current);
  }, []);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked.current || !code.trim()) return;
    locked.current = true;
    setSending(true);
    setStatus("");

    try {
      const response = await fetch("/api/pout", {
        method: "POST",
        headers: { Authorization: `Bearer ${code.trim()}`, "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      if (response.ok || response.status === 409) {
        try { localStorage.setItem(storageKey, code.trim()); } catch {}
        setRemembered(true);
      }
      if (response.ok) {
        setMessage("");
        setStatus("فرستاده شد 🥺");
      } else if (response.status === 409) {
        setStatus("هنوز گوشیش آماده نیست.");
      } else if (response.status === 401) {
        try { localStorage.removeItem(storageKey); } catch {}
        setRemembered(false);
        setStatus("کد درست نیست.");
      } else {
        setStatus("نرفت. دوباره امتحان کن.");
      }
    } catch {
      setStatus("نرفت. دوباره امتحان کن.");
    } finally {
      setSending(false);
      setCooling(true);
      cooldown.current = setTimeout(() => {
        locked.current = false;
        setCooling(false);
      }, 10000);
    }
  }

  return (
    <form className="form-stack" onSubmit={send}>
      {ready && !remembered && (
        <label className="field">
          کد مخصوص تو
          <input type="password" value={code} onChange={(event) => setCode(event.target.value)}
            placeholder="کدت رو وارد کن" required autoComplete="off" disabled={sending} />
        </label>
      )}
      <label className="field">
        <span>پیامت <span className="optional">اختیاری</span></span>
        <textarea value={message} onChange={(event) => setMessage(event.target.value)}
          maxLength={200} rows={3} disabled={sending}
          placeholder="مثلاً: اصلاً حواست بهم نیست!" aria-describedby="message-hint" />
      </label>
      <div className="field-note">
        <span id="message-hint">اگه چیزی بگی، همونو برات می‌فرستم.</span>
        <span aria-hidden="true" dir="ltr">{format.format(message.length)} / ۲۰۰</span>
      </div>
      <button className="primary" disabled={!ready || !code.trim() || sending || cooling}>
        {sending ? "داره می‌ره…" : "قهرم"}
      </button>
      <p className="status" role="status">{status}</p>
    </form>
  );
}
