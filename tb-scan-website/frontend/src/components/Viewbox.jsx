/**
 * Viewbox — the signature visual motif of the site: a lightbox-style frame
 * with reticle corner brackets, echoing a PACS/DICOM viewer. Used for the
 * hero mockup, the uploader, and the scan result.
 */
export default function Viewbox({ children, scanning = false, className = "" }) {
  return (
    <div className={`bracket-frame relative ${className}`}>
      <span className="bf-tr" />
      <span className="bf-bl" />
      <div className="relative overflow-hidden rounded-sm">
        {children}
        {scanning && (
          <div
            className="pointer-events-none absolute inset-x-0 h-1/3 animate-scan"
            style={{
              background:
                "linear-gradient(to bottom, transparent, rgba(73,199,184,0.35), transparent)",
            }}
          />
        )}
      </div>
    </div>
  );
}
