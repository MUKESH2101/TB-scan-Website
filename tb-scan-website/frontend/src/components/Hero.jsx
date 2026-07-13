import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Viewbox from "./Viewbox.jsx";

const READOUTS = [
  { label: "Sensitivity (Shenzhen)", value: "99%" },
  { label: "AUROC (best)", value: "0.99" },
  { label: "Datasets validated", value: "3" },
];

export default function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-6 pt-16 pb-24 md:pt-24 md:pb-32">
      <div className="grid md:grid-cols-2 gap-16 items-center">
        <div className="animate-fadeUp">
          <div className="inline-flex items-center gap-2 rounded-full border hairline px-3 py-1 mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan animate-pulseSoft" />
            <span className="font-mono text-xs text-text-muted tracking-wide">
              CAE-NN + MS-CNN ensemble
            </span>
          </div>

          <h1 className="font-display text-balance text-4xl md:text-5xl lg:text-[3.4rem] leading-[1.08] text-text">
            See tuberculosis
            <br />
            <span className="text-cyan-bright">before it's missed.</span>
          </h1>

          <p className="mt-6 text-lg text-text-muted leading-relaxed max-w-md">
            Upload a chest X-ray and get an instant triage read from an ensemble deep
            learning model, built for clinics where a radiologist isn't always in the room.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              to="/scan"
              className="group inline-flex items-center gap-2 rounded-full bg-cyan px-6 py-3.5 text-sm font-semibold text-void hover:bg-cyan-bright transition-colors"
            >
              Start a scan
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/about"
              className="text-sm font-medium text-text-muted hover:text-text transition-colors"
            >
              How the model works →
            </Link>
          </div>

          <dl className="mt-14 grid grid-cols-3 gap-6 max-w-md border-t hairline pt-6">
            {READOUTS.map((r) => (
              <div key={r.label}>
                <dt className="text-[11px] text-text-faint leading-tight">{r.label}</dt>
                <dd className="font-mono text-xl text-cyan-bright mt-1">{r.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="animate-fadeUp [animation-delay:150ms]">
          <Viewbox className="mx-auto w-full max-w-sm">
            <div className="bg-film aspect-[3/4] flex items-center justify-center p-6">
              <ChestIllustration />
            </div>
          </Viewbox>
          <div className="flex items-center justify-between mt-3 px-1">
            <span className="font-mono text-[11px] text-text-faint">SAMPLE_VIEWBOX.PNG</span>
            <span className="font-mono text-[11px] text-amber">flagged region</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function ChestIllustration() {
  return (
    <svg viewBox="0 0 200 260" className="w-full h-full">
      <defs>
        <linearGradient id="lungFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c7cdcb" />
          <stop offset="100%" stopColor="#b7bdbb" />
        </linearGradient>
      </defs>
      {/* thoracic cavity */}
      <path
        d="M100 15 C55 15 30 55 28 105 C26 155 40 205 65 240 L135 240 C160 205 174 155 172 105 C170 55 145 15 100 15 Z"
        fill="url(#lungFill)"
        opacity="0.5"
      />
      {/* spine */}
      <line x1="100" y1="20" x2="100" y2="235" stroke="#8b9391" strokeWidth="3" />
      {Array.from({ length: 11 }).map((_, i) => (
        <line
          key={i}
          x1="92"
          y1={35 + i * 18}
          x2="108"
          y2={35 + i * 18}
          stroke="#8b9391"
          strokeWidth="2"
        />
      ))}
      {/* ribs */}
      {Array.from({ length: 7 }).map((_, i) => {
        const y = 40 + i * 24;
        const spread = 60 + i * 3;
        return (
          <g key={i} stroke="#9aa19f" strokeWidth="2" fill="none">
            <path d={`M100 ${y} C ${100 - spread * 0.5} ${y - 5}, ${100 - spread} ${y + 20}, ${100 - spread * 0.85} ${y + 45}`} />
            <path d={`M100 ${y} C ${100 + spread * 0.5} ${y - 5}, ${100 + spread} ${y + 20}, ${100 + spread * 0.85} ${y + 45}`} />
          </g>
        );
      })}
      {/* clavicles */}
      <path d="M60 35 C75 25 90 25 100 32" stroke="#9aa19f" strokeWidth="3" fill="none" />
      <path d="M140 35 C125 25 110 25 100 32" stroke="#9aa19f" strokeWidth="3" fill="none" />
      {/* flagged lesion region, echoing Fig.1 of the paper */}
      <rect x="122" y="70" width="34" height="34" fill="none" stroke="#E8A23D" strokeWidth="2" />
    </svg>
  );
}
