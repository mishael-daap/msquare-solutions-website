"use client";

import Link from "next/link";

const LINKS = [
  { route: "/", label: "Home", num: "1" },
  { route: "/portfolio", label: "Portfolio", num: "2" },
  { route: "/contact", label: "Contact", num: "3" },
];

export default function PillNav({ active }) {
  return (
    <nav className="pillnav" aria-label="Main">
      <Link className="logo" href="/">MS.SQ</Link>
      <span className="sep" />
      {LINKS.map((l) => (
        <Link
          key={l.route}
          href={l.route}
          className={`pill${active === l.route ? " active" : ""}`}
          aria-current={active === l.route ? "page" : undefined}
        >
          <span className="lab">{l.label}</span>
          <span className="num">{l.num}</span>
        </Link>
      ))}
    </nav>
  );
}
