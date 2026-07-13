import { useCallback, useRef, useState } from "react";
import { UploadCloud, FileImage } from "lucide-react";
import Viewbox from "./Viewbox.jsx";

const ACCEPTED = ".png,.jpg,.jpeg,.tif,.tiff,.dcm,.dicom";

export default function UploadCard({ onFile, error }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const handleFiles = useCallback(
    (files) => {
      const file = files?.[0];
      if (file) onFile(file);
    },
    [onFile]
  );

  return (
    <Viewbox className="w-full">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`bg-film aspect-[4/3] flex flex-col items-center justify-center gap-4 cursor-pointer transition-colors ${
          dragging ? "bg-film-dim" : ""
        }`}
      >
        <div className="h-14 w-14 rounded-full bg-ink/10 flex items-center justify-center">
          <UploadCloud className="h-6 w-6 text-ink" strokeWidth={1.5} />
        </div>
        <div className="text-center px-6">
          <p className="text-ink font-semibold text-sm">Drop a chest X-ray, or click to browse</p>
          <p className="text-ink/60 text-xs mt-1.5 flex items-center justify-center gap-1.5">
            <FileImage className="h-3.5 w-3.5" /> PNG, JPEG, TIFF or DICOM · up to 25MB
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
      {error && (
        <div className="absolute inset-x-0 bottom-0 bg-amber-soft border-t border-amber/40 px-4 py-2.5">
          <p className="text-xs text-amber font-medium">{error}</p>
        </div>
      )}
    </Viewbox>
  );
}
