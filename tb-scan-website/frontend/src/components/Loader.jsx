import { useEffect, useState } from "react";
import Viewbox from "./Viewbox.jsx";

const STAGES = [
  "Reading image data…",
  "Normalising contrast…",
  "Cropping lung field…",
  "Running CAE-NN…",
  "Running MS-CNN…",
  "Fusing ensemble features…",
];

export default function Loader({ previewUrl }) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setStage((s) => (s + 1 < STAGES.length ? s + 1 : s));
    }, 550);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="w-full">
      <Viewbox className="w-full" scanning>
        <div className="bg-film aspect-[4/3] flex items-center justify-center overflow-hidden">
          {previewUrl && (
            <img src={previewUrl} alt="Uploaded X-ray preview" className="h-full w-full object-contain opacity-90" />
          )}
        </div>
      </Viewbox>
      <div className="mt-4 space-y-1.5">
        {STAGES.map((s, i) => (
          <div key={s} className="flex items-center gap-2.5 font-mono text-xs">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                i < stage ? "bg-cyan" : i === stage ? "bg-cyan animate-pulseSoft" : "bg-hairline"
              }`}
            />
            <span className={i <= stage ? "text-text-muted" : "text-text-faint"}>{s}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
