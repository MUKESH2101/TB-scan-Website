import { AlertTriangle, CheckCircle2, FlaskConical, RotateCcw } from "lucide-react";
import Viewbox from "./Viewbox.jsx";
import Gauge from "./Gauge.jsx";

export default function ResultPanel({ result, onReset }) {
  const positive = result.label === "TB Suspected";

  return (
    <div className="w-full animate-fadeUp">
      {result.demo_mode && (
        <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-amber/30 bg-amber-soft px-4 py-3">
          <FlaskConical className="h-4 w-4 text-amber shrink-0 mt-0.5" />
          <p className="text-xs text-amber leading-relaxed">
            <strong className="font-semibold">Demo mode.</strong> No trained model weights are
            loaded yet — this score is a placeholder so the interface can be tested end-to-end.
            It will switch to real predictions automatically once{" "}
            <code className="font-mono">ensemble.pt</code> is added to the backend.
          </p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <Viewbox className="w-full">
          <div className="bg-film aspect-[4/3] flex items-center justify-center overflow-hidden">
            <img
              src={`data:image/png;base64,${result.processed_image}`}
              alt="Pre-processed chest X-ray"
              className="h-full w-full object-contain"
            />
          </div>
        </Viewbox>

        <div className="rounded-xl border hairline bg-panel p-6 flex flex-col">
          <div className="flex items-center gap-2.5 mb-6">
            {positive ? (
              <AlertTriangle className="h-5 w-5 text-amber" />
            ) : (
              <CheckCircle2 className="h-5 w-5 text-cyan" />
            )}
            <span
              className={`font-display text-xl ${positive ? "text-amber" : "text-cyan-bright"}`}
            >
              {result.label}
            </span>
          </div>

          <div className="flex justify-center py-2">
            <Gauge probability={result.probability} positive={positive} />
          </div>

          <dl className="mt-6 space-y-2.5 text-sm border-t hairline pt-5">
            <Row label="File" value={result.filename} />
            <Row label="Decision threshold" value={`${(result.threshold * 100).toFixed(0)}%`} />
            <Row label="Model" value="CAE-NN + MS-CNN ensemble" />
          </dl>

          <p className="text-xs text-text-faint mt-6 leading-relaxed">
            This is a triage aid, not a diagnosis. Findings should always be confirmed by a
            qualified radiologist, ideally alongside sputum testing for active cases.
          </p>

          <button
            onClick={onReset}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-full border hairline px-5 py-2.5 text-sm font-medium text-text-muted hover:text-text hover:border-cyan/40 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Scan another image
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-text-faint">{label}</dt>
      <dd className="font-mono text-text-muted text-right truncate max-w-[60%]">{value}</dd>
    </div>
  );
}
