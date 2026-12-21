"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { initCubeScene } from "@/lib/cubeScene";
import "./hero.css";

export default function Hero() {
  const heroRef = useRef(null);
  const canvasRef = useRef(null);
  const loaderRef = useRef(null);

  useEffect(() => {
    const cleanup = initCubeScene({
      canvas: canvasRef.current,
      hero: heroRef.current,
      loader: loaderRef.current,
    });
    return cleanup;
  }, []);

  return (
    <section className="hero" id="hero" ref={heroRef}>
      <canvas id="scene" ref={canvasRef} aria-label="Rotatable glass cube. Drag to rotate." />

      <div className="ui">
        <h1 className="sr-only">Websites that bring you customers</h1>

        <header className="nav">
          <Link href="/" className="logo" aria-label="Msquare Solutions home">
            <i className="logo-mark" /><b>Msquare</b><span>Solutions</span>
          </Link>
          <ul className="nav-links">
            <li><Link href="/">Home</Link></li>
            <li><Link href="/portfolio">Portfolio</Link></li>
            <li><Link href="/contact">Contact Us</Link></li>
          </ul>
        </header>

        <div className="arrows">
          <button className="arrow arrow-prev" aria-label="Previous">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          </button>
          <button className="arrow arrow-next" aria-label="Next">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
        </div>

        <nav className="dots" aria-label="Slides">
          <button className="dot" aria-label="Slide 1" />
          <button className="dot active" aria-label="Slide 2" />
          <button className="dot" aria-label="Slide 3" />
        </nav>

        <p className="tagline">Fast, honest websites<br /><strong>built for growth.</strong></p>

        <div className="cta-row">
          <Link href="/portfolio" className="cta">See our work</Link>
          <span className="cta-line" />
          <span className="count" aria-hidden="true">03</span>
        </div>

        <div className="loader" ref={loaderRef}>Loading model</div>
      </div>
    </section>
  );
}
