import Link from "next/link";
import Hero from "@/components/Hero";
import LandingAbout from "@/components/LandingAbout";
import "./landing.css";

export default function Home() {
  return (
    <>
      <Hero />
      <LandingAbout />
      <footer className="site-footer">
        <div className="footer-inner">
          <span className="f-brand">Msquare Solutions</span>
          <nav className="f-links" aria-label="Footer">
            <Link href="/portfolio">Portfolio</Link>
            <Link href="/contact">Contact</Link>
          </nav>
          <span className="f-meta">Web design and development · Nigeria</span>
        </div>
      </footer>
    </>
  );
}
