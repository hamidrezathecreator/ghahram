import { Sender } from "./sender";

export default function Home() {
  return (
    <main className="shell">
      <article className="letter">
        <header className="masthead">
          <img className="stamp" src="/icons/mark.svg" alt="" width={78} height={78} />
          <p className="eyebrow">فقط بین خودمون</p>
          <h1>قهرم</h1>
        </header>
        <Sender />
      </article>
    </main>
  );
}
