import { Layers, Waves, GitMerge } from "lucide-react";

export default function ModelArchitecture() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24 border-t hairline" id="model">
      <p className="font-mono text-xs uppercase tracking-wider text-cyan mb-3">Architecture</p>
      <h2 className="font-display text-3xl md:text-4xl text-text text-balance mb-4">
        Two ways of looking at the same film.
      </h2>
      <p className="text-text-muted max-w-xl mb-14 leading-relaxed">
        Each model captures something the other misses. Fusing their feature maps —
        rather than just averaging their predictions — is what pushes the ensemble
        past either model alone.
      </p>

      <div className="grid md:grid-cols-2 gap-6">
        <ArchCard
          icon={Layers}
          eyebrow="Unsupervised feature extraction"
          title="CAE-NN"
          subtitle="Convolutional Autoencoder"
          points={[
            "6-layer encoder compresses a 512×512 film to an 8×8×128 latent map",
            "Trained to reconstruct the X-ray with no labels, then fine-tuned as a classifier",
            "Good at picking up subtle, diffuse texture changes",
          ]}
          bars={[32, 32, 64, 64, 128, 128]}
        />
        <ArchCard
          icon={Waves}
          eyebrow="Supervised, multi-receptive-field"
          title="MS-CNN"
          subtitle="Multi-scale ResNet + deep layer aggregation"
          points={[
            "16 residual blocks with a 4-way multi-scale split per block",
            "Hierarchical tree aggregation merges neighbouring blocks",
            "Strong at localised lesions — nodules, cavities, opacities",
          ]}
          bars={[64, 128, 256, 512]}
        />
      </div>

      <div className="mt-6 rounded-xl border border-cyan/30 bg-cyan/5 p-6 md:p-8 flex flex-col md:flex-row items-center gap-6">
        <div className="h-12 w-12 rounded-full bg-cyan/15 flex items-center justify-center shrink-0">
          <GitMerge className="h-6 w-6 text-cyan" strokeWidth={1.75} />
        </div>
        <div>
          <h3 className="text-text font-semibold mb-1.5">Feature-level fusion</h3>
          <p className="text-sm text-text-muted leading-relaxed max-w-2xl">
            The CAE-NN's 128-channel latent map and the MS-CNN's 512-channel feature map —
            both at the same 8×8 resolution — are concatenated and passed through a shared
            classifier head. No extra hyperparameter tuning: the ensemble reuses the CAE-NN
            classifier configuration to avoid overfitting on top of two already-trained models.
          </p>
        </div>
      </div>
    </section>
  );
}

function ArchCard({ icon: Icon, eyebrow, title, subtitle, points, bars }) {
  const max = Math.max(...bars);
  return (
    <div className="rounded-xl border hairline bg-panel p-6 md:p-8">
      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-text-faint mb-2">{eyebrow}</p>
          <h3 className="font-display text-2xl text-text">{title}</h3>
          <p className="text-sm text-text-muted mt-0.5">{subtitle}</p>
        </div>
        <Icon className="h-6 w-6 text-cyan shrink-0" strokeWidth={1.75} />
      </div>

      <div className="flex items-end gap-1.5 h-16 mb-6" aria-hidden="true">
        {bars.map((b, i) => (
          <div
            key={i}
            className="flex-1 rounded-t-sm bg-gradient-to-t from-cyan/20 to-cyan/60"
            style={{ height: `${(b / max) * 100}%` }}
          />
        ))}
      </div>

      <ul className="space-y-2.5">
        {points.map((p) => (
          <li key={p} className="flex gap-2.5 text-sm text-text-muted leading-relaxed">
            <span className="mt-2 h-1 w-1 rounded-full bg-cyan shrink-0" />
            {p}
          </li>
        ))}
      </ul>
    </div>
  );
}
