"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import "./contact.css";

// Replace these before sharing the page.
const EMAIL = "hello@msquare.example";
const WHATSAPP_NUMBER = "2340000000000";
const WHATSAPP_TEXT = "Hi Msquare, I need a website.";

export default function ContactContent() {
  const rootRef = useRef(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.fromTo(
        ".contact-line span",
        { yPercent: 112 },
        { yPercent: 0, duration: 1.15, stagger: 0.09 }
      )
        .fromTo(
          ".contact-reveal",
          { opacity: 0, y: 26 },
          { opacity: 1, y: 0, duration: 1, stagger: 0.09 },
          0.3
        )
        .fromTo(
          ".contact-field",
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.9, stagger: 0.08 },
          0.45
        );
    }, rootRef);
    return () => ctx.revert();
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") || "");
    const contact = String(data.get("contact") || "");
    const message = String(data.get("message") || "");
    const subject = encodeURIComponent(`Website enquiry from ${name || "a visitor"}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail or phone: ${contact}\n\n${message}`
    );
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
  }

  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_TEXT)}`;

  return (
    <main className="contact-page" ref={rootRef}>
      <div className="contact-inner">
        <div className="contact-left">
          <h1 className="contact-title">
            <span className="contact-line"><span>Have a project</span></span>
            <span className="contact-line"><span>in mind?</span></span>
          </h1>
          <p className="contact-sub contact-reveal">
            Tell us what the business is and what the website needs to do. If we can&apos;t
            help, we&apos;ll say so.
          </p>

          <div className="contact-channels contact-reveal">
            <a className="contact-channel" href={waHref} target="_blank" rel="noopener noreferrer">
              <span className="contact-channel-label">WhatsApp</span>
              <span className="contact-channel-value">Message us</span>
            </a>
            <a className="contact-channel" href={`mailto:${EMAIL}`}>
              <span className="contact-channel-label">Email</span>
              <span className="contact-channel-value">{EMAIL}</span>
            </a>
          </div>

          <p className="contact-meta contact-reveal">Based in Nigeria. Working with clients everywhere.</p>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          <div className="contact-field">
            <label htmlFor="name">Your name</label>
            <input id="name" name="name" type="text" autoComplete="name" required />
          </div>
          <div className="contact-field">
            <label htmlFor="contact">Email or phone</label>
            <input id="contact" name="contact" type="text" autoComplete="email" required />
          </div>
          <div className="contact-field">
            <label htmlFor="message">What do you need?</label>
            <textarea
              id="message"
              name="message"
              rows={4}
              placeholder="A five page site for my solar business, launching next month..."
              required
            />
          </div>
          <div className="contact-field">
            <button className="contact-submit" type="submit">
              Send message
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
