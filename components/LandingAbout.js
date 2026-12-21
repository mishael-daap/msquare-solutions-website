"use client";

import { useEffect, useRef } from "react";
import { initAboutScene } from "@/lib/aboutScene";
import "./about.css";

export default function LandingAbout() {
  const hostRef = useRef(null);
  const wrapRef = useRef(null);
  const hintRef = useRef(null);

  useEffect(() => {
    const cleanup = initAboutScene({
      host: hostRef.current,
      wrapEl: wrapRef.current,
      hint: hintRef.current,
    });
    return cleanup;
  }, []);

  return (
    <section className="about-wrap" ref={wrapRef} aria-label="What we do">
      <div className="about-sticky">
        <div className="cv" ref={hostRef} />
        <div className="a-scroll" ref={hintRef}>
          Scroll <span>→</span>
        </div>
      </div>
    </section>
  );
}
