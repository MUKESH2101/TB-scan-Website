import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import UploadCard from "../components/UploadCard.jsx";
import Loader from "../components/Loader.jsx";
import ResultPanel from "../components/ResultPanel.jsx";
import { scanImage } from "../api/client.js";

export default function Scan() {
  const [status, setStatus] = useState("idle"); // idle | loading | done | error
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function handleFile(file) {
    setError(null);
    setStatus("loading");
    setPreviewUrl(URL.createObjectURL(file));

    try {
      const data = await scanImage(file);
      setResult(data);
      setStatus("done");
    } catch (err) {
      setError(err.message || "Something went wrong while analysing this image.");
      setStatus("error");
    }
  }

  function reset() {
    setStatus("idle");
    setResult(null);
    setError(null);
    setPreviewUrl(null);
  }

  return (
    <section className="mx-auto max-w-3xl px-6 py-16 md:py-20">
      <div className="mb-12 text-center">
        <p className="font-mono text-xs uppercase tracking-wider text-cyan mb-3">Scan</p>
        <h1 className="font-display text-3xl md:text-4xl text-text text-balance">
          Load a chest X-ray for screening
        </h1>
        <p className="text-text-muted mt-3 max-w-lg mx-auto">
          Runs entirely through the preprocessing and ensemble pipeline described on the
          model page — nothing is stored after your session ends.
        </p>
      </div>

      {status === "idle" && <UploadCard onFile={handleFile} />}
      {status === "loading" && <Loader previewUrl={previewUrl} />}
      {status === "done" && result && <ResultPanel result={result} onReset={reset} />}

      {status === "error" && (
        <div className="text-center">
          <div className="mx-auto max-w-md flex items-start gap-3 rounded-lg border border-amber/30 bg-amber-soft px-5 py-4 text-left">
            <AlertCircle className="h-5 w-5 text-amber shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber">Couldn't complete the scan</p>
              <p className="text-xs text-amber/90 mt-1 leading-relaxed">{error}</p>
            </div>
          </div>
          <button
            onClick={reset}
            className="mt-6 text-sm font-medium text-cyan-bright hover:text-cyan transition-colors"
          >
            Try again
          </button>
        </div>
      )}
    </section>
  );
}
