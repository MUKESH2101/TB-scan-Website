import { ShieldAlert } from "lucide-react";

const DATASETS = [
  { code: "MC", name: "Montgomery County, USA", tb: 58, hc: 80, note: "Eureka stationary X-ray (CR), 12-bit PNG" },
  { code: "SZ", name: "Shenzhen No.3 Hospital, China", tb: 336, hc: 326, note: "Wide range of active TB presentations" },
  { code: "SK", name: "Songklanagarind Hospital, Thailand", tb: 268, hc: 274, note: "Only active TB cases; confirmed by sputum culture" },
];

export default function About() {
  return (
    <section className="mx-auto max-w-4xl px-6 py-16 md:py-20">
      <p className="font-mono text-xs uppercase tracking-wider text-cyan mb-3">Model & data</p>
      <h1 className="font-display text-3xl md:text-4xl text-text text-balance mb-6">
        What's under the hood
      </h1>
      <p className="text-text-muted leading-relaxed max-w-2xl">
        This tool wraps an ensemble of a convolutional autoencoder (CAE-NN) and a
        multi-scale ResNet with deep layer aggregation (MS-CNN), trained to separate
        normal chest X-rays from those showing active pulmonary tuberculosis. Every
        upload goes through the same preprocessing pipeline used during validation:
        percentile contrast normalisation, histogram equalisation, lung-field cropping,
        and a resize to 512×512.
      </p>

      <div className="mt-14">
        <h2 className="font-display text-2xl text-text mb-5">Validation datasets</h2>
        <div className="rounded-xl border hairline overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-raised text-text-faint text-left font-mono text-xs uppercase tracking-wider">
                <th className="px-5 py-3 font-medium">Set</th>
                <th className="px-5 py-3 font-medium">Source</th>
                <th className="px-5 py-3 font-medium text-right">TB cases</th>
                <th className="px-5 py-3 font-medium text-right">Healthy</th>
                <th className="px-5 py-3 font-medium hidden sm:table-cell">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {DATASETS.map((d) => (
                <tr key={d.code}>
                  <td className="px-5 py-3.5 font-mono text-cyan-bright">{d.code}</td>
                  <td className="px-5 py-3.5 text-text">{d.name}</td>
                  <td className="px-5 py-3.5 text-right font-mono text-text-muted">{d.tb}</td>
                  <td className="px-5 py-3.5 text-right font-mono text-text-muted">{d.hc}</td>
                  <td className="px-5 py-3.5 text-text-muted hidden sm:table-cell">{d.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-14 grid sm:grid-cols-2 gap-6">
        <div className="rounded-xl border hairline bg-panel p-6">
          <h3 className="text-text font-semibold mb-2">Where it tends to miss</h3>
          <p className="text-sm text-text-muted leading-relaxed">
            Expert review found most false negatives involved minimal abnormalities,
            indeterminate TB activity, or lesions in the upper lung zones — areas
            partly obscured by rib bone. Most false positives came from non-TB
            abnormalities like an enlarged heart, a dilated aorta, or suboptimal
            positioning during the X-ray.
          </p>
        </div>
        <div className="rounded-xl border hairline bg-panel p-6">
          <h3 className="text-text font-semibold mb-2">Who it wasn't trained on</h3>
          <p className="text-sm text-text-muted leading-relaxed">
            HIV-positive patients were excluded from the clinical training set, since
            TB presents atypically in immunocompromised patients. Treat results for
            that population with extra caution.
          </p>
        </div>
      </div>

      <div className="mt-10 flex items-start gap-3 rounded-xl border border-amber/30 bg-amber-soft p-6">
        <ShieldAlert className="h-5 w-5 text-amber shrink-0 mt-0.5" />
        <div>
          <h3 className="text-amber font-semibold mb-1.5">This is a triage aid, not a diagnosis</h3>
          <p className="text-sm text-amber/90 leading-relaxed">
            Results from this tool are intended to help prioritise cases for expert review,
            particularly where radiologists are scarce. They are not a substitute for
            clinical judgement, sputum testing, or a qualified radiologist's interpretation.
          </p>
        </div>
      </div>

      <div className="mt-14 text-sm text-text-faint leading-relaxed">
        <p>
          Based on: García Seco de Herrera, A., Yagis, E., Pinpo, N., Abolghasemi, V.,
          Andritsch, J., Chaichulee, S., Dicente Cid, Y. & Ingviya, T. "Ensemble deep
          learning architectures for detecting pulmonary tuberculosis in chest X-rays."
          <em> Scientific Reports</em> 16, 1242 (2026).
        </p>
      </div>
    </section>
  );
}
