import Link from "next/link";
import {Mascot} from "./studio/Hero";
import {Logo} from "./studio/marks";

export default function NotFound() {
  return <main className="missing">
    <header className="wrap"><Logo href="/"/></header>
    <section className="hero wrap">
      <div className="hero-copy">
        <h1>This page<br/><span>ghosted us.</span></h1>
        <p>404. Our ghost swears it was here a minute ago.</p>
        <Link href="/" className="button orange">Take me home</Link>
      </div>
      <Mascot/>
    </section>
  </main>
}
