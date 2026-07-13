import { Crosshair } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t hairline mt-32">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
          <div className="max-w-sm">
            <div className="flex items-center gap-2 mb-3">
              <Crosshair className="h-4 w-4 text-cyan" />
              <span className="font-display text-base text-text">Pulmo</span>
            </div>
            <p className="text-sm text-text-muted leading-relaxed">
              A research-stage triage tool for pulmonary tuberculosis screening from
              chest X-rays, built on an ensemble of a convolutional autoencoder and a
              multi-scale ResNet with deep layer aggregation.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 text-sm">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-text-faint mb-3">Reference</p>
              <p className="text-text-muted leading-relaxed max-w-[220px]">
                García Seco de Herrera et al., "Ensemble deep learning architectures for
                detecting pulmonary tuberculosis in chest X-rays," Scientific Reports (2026).
              </p>
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-text-faint mb-3">Datasets</p>
              <ul className="space-y-1.5 text-text-muted">
                <li>Montgomery County (NLM/NIH)</li>
                <li>Shenzhen No.3 Hospital (NLM/NIH)</li>
                <li>Songklanagarind Hospital</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t hairline flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p className="text-xs text-text-faint">
            Not a certified diagnostic device. Intended for research and triage support only —
            always confirm findings with a qualified radiologist.
          </p>
          <p className="text-xs text-text-faint font-mono">© {new Date().getFullYear()} Pulmo Screening</p>
        </div>
      </div>
    </footer>
  );
}
