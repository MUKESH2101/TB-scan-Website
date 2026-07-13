const DATASETS = [
  {
    code: "SZ",
    name: "Shenzhen No.3 Hospital",
    location: "Guangdong, China",
    metrics: { AUROC: 0.99, Accuracy: 0.96, Sensitivity: 0.99, Specificity: 0.94 },
  },
  {
    code: "SK",
    name: "Songklanagarind Hospital",
    location: "Songkhla, Thailand",
    metrics: { AUROC: 0.97, Accuracy: 0.93, Sensitivity: 0.94, Specificity: 0.92 },
  },
  {
    code: "MC",
    name: "Montgomery County",
    location: "Maryland, USA",
    metrics: { AUROC: 0.77, Accuracy: 0.77, Sensitivity: 0.81, Specificity: 0.73 },
  },
];

export default function PerformanceStats() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24 border-t hairline">
      <p className="font-mono text-xs uppercase tracking-wider text-cyan mb-3">Validation</p>
      <h2 className="font-display text-3xl md:text-4xl text-text text-balance mb-4">
        Tested across three countries.
      </h2>
      <p className="text-text-muted max-w-xl mb-14 leading-relaxed">
        Ensemble model performance with data augmentation, five-fold cross-validated,
        as reported in the underlying study.
      </p>

      <div className="grid md:grid-cols-3 gap-6">
        {DATASETS.map((ds) => (
          <div key={ds.code} className="rounded-xl border hairline bg-panel p-6">
            <div className="flex items-center justify-between mb-1">
              <span className="font-mono text-xs text-cyan-bright">{ds.code}</span>
              <span className="font-mono text-2xl text-text">{(ds.metrics.AUROC * 100).toFixed(0)}</span>
            </div>
            <h3 className="text-text font-semibold leading-snug">{ds.name}</h3>
            <p className="text-xs text-text-faint mb-6">{ds.location}</p>

            <div className="space-y-3">
              {Object.entries(ds.metrics).map(([label, value]) => (
                <div key={label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-text-muted">{label}</span>
                    <span className="font-mono text-text-muted">{(value * 100).toFixed(0)}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-raised overflow-hidden">
                    <div
                      className="h-full rounded-full bg-cyan"
                      style={{ width: `${value * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-text-faint mt-8 max-w-2xl leading-relaxed">
        The Montgomery County set is small (138 images total), which the original authors
        note likely explains its lower scores relative to the other two datasets.
      </p>
    </section>
  );
}
