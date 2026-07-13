import { UploadCloud, SlidersHorizontal, GitMerge, FileCheck2 } from "lucide-react";

const STEPS = [
  {
    icon: UploadCloud,
    title: "Upload the film",
    body: "Drop a chest X-ray — PNG, JPEG, or raw DICOM straight from the scanner.",
  },
  {
    icon: SlidersHorizontal,
    title: "Normalise & crop",
    body: "Percentile contrast normalisation, histogram equalisation, and a central lung-field crop to 512×512.",
  },
  {
    icon: GitMerge,
    title: "Dual-model ensemble",
    body: "A convolutional autoencoder and a multi-scale ResNet independently score the image; their features are fused.",
  },
  {
    icon: FileCheck2,
    title: "Triage result",
    body: "A probability score and Normal / TB-suspected label, ready for a clinician to confirm.",
  },
];

function Sprockets() {
  return (
    <div className="flex justify-between px-1">
      {Array.from({ length: 18 }).map((_, i) => (
        <span key={i} className="h-2 w-2 rounded-[2px] bg-void border hairline" />
      ))}
    </div>
  );
}

export default function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24 border-t hairline">
      <div className="flex items-end justify-between mb-12 flex-wrap gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-cyan mb-3">Process</p>
          <h2 className="font-display text-3xl md:text-4xl text-text text-balance">
            One upload, four frames of processing.
          </h2>
        </div>
        <p className="text-sm text-text-muted max-w-xs">
          Every scan runs the same reproducible pipeline described in our validation study —
          no manual steps, no guesswork.
        </p>
      </div>

      <div className="rounded-xl border hairline bg-panel overflow-hidden">
        <div className="pt-3">
          <Sprockets />
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-hairline">
          {STEPS.map((step, i) => (
            <div key={step.title} className="p-6 relative">
              <span className="font-mono text-xs text-text-faint">FRAME {String(i + 1).padStart(2, "0")}</span>
              <step.icon className="h-6 w-6 text-cyan mt-4 mb-4" strokeWidth={1.75} />
              <h3 className="text-text font-semibold mb-2">{step.title}</h3>
              <p className="text-sm text-text-muted leading-relaxed">{step.body}</p>
            </div>
          ))}
        </div>
        <div className="pb-3">
          <Sprockets />
        </div>
      </div>
    </section>
  );
}
