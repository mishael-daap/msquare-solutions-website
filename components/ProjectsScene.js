"use client";

import { useEffect, useRef } from "react";
import { initProjectsScene } from "@/lib/projectsScene";
import "./portfolio.css";

export default function ProjectsScene() {
  const hostRef = useRef(null);
  const pCurRef = useRef(null);
  const lbRef = useRef(null);
  const lbvRef = useRef(null);
  const lbTRef = useRef(null);
  const lbCRef = useRef(null);
  const lbDRef = useRef(null);
  const lbCloseRef = useRef(null);

  useEffect(() => {
    const cleanup = initProjectsScene({
      host: hostRef.current,
      pCur: pCurRef.current,
      lb: lbRef.current,
      lbv: lbvRef.current,
      lbT: lbTRef.current,
      lbC: lbCRef.current,
      lbD: lbDRef.current,
      lbClose: lbCloseRef.current,
    });
    return cleanup;
  }, []);

  return (
    <div className="projects-page">
      <div className="projects-host" ref={hostRef} />
      <div className="p-cursor" ref={pCurRef}>View</div>
      <div className="lb" ref={lbRef}>
        <video ref={lbvRef} muted loop playsInline />
        <div className="row">
          <div>
            <h3>
              <span ref={lbTRef} />
              <em ref={lbCRef} />
            </h3>
            <p ref={lbDRef} />
          </div>
          <button className="close" ref={lbCloseRef}>Close</button>
        </div>
      </div>
    </div>
  );
}
