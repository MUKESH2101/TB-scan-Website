import { NavLink } from "react-router-dom";
import { Crosshair, Menu, X } from "lucide-react";
import { useState } from "react";

const links = [
  { to: "/", label: "Home" },
  { to: "/scan", label: "Scan" },
  { to: "/about", label: "Model & Data" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b hairline backdrop-blur bg-void/80">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex h-16 items-center justify-between">
          <NavLink to="/" className="flex items-center gap-2.5 group" onClick={() => setOpen(false)}>
            <Crosshair className="h-5 w-5 text-cyan transition-transform duration-500 group-hover:rotate-90" />
            <span className="font-display text-lg tracking-tight text-text">Pulmo</span>
          </NavLink>

          <nav className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                className={({ isActive }) =>
                  `px-4 py-2 text-sm font-medium rounded-full transition-colors ${
                    isActive
                      ? "text-void bg-cyan"
                      : "text-text-muted hover:text-text hover:bg-raised"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <NavLink
            to="/scan"
            className="hidden md:inline-flex items-center gap-2 rounded-full border border-cyan/40 px-4 py-2 text-sm font-medium text-cyan-bright hover:bg-cyan/10 transition-colors"
          >
            Start a scan
          </NavLink>

          <button
            className="md:hidden text-text-muted"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t hairline px-6 py-4 flex flex-col gap-1 bg-void">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive ? "text-void bg-cyan" : "text-text-muted hover:bg-raised hover:text-text"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>
      )}
    </header>
  );
}
