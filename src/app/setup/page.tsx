import Link from "next/link";
import { Receiver } from "./receiver";

export default function Setup() {
  return (
    <main className="shell">
      <article className="letter">
        <header className="masthead">
          <img className="stamp" src="/icons/mark.svg" alt="" width={78} height={78} />
          <p className="eyebrow">قهرم</p>
          <h1 className="setup-title">تنظیم اعلان‌ها</h1>
          <p className="intro">روی همون دستگاهی که می‌خوای پیام‌ها رو بگیره، اعلان رو فعال کن.</p>
        </header>
        <Receiver />
        <Link className="back-link" href="/">برگشت به قهرم</Link>
      </article>
    </main>
  );
}
