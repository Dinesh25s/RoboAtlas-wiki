export function ArchitectureStrip({
  title,
  layers,
}: {
  title: string;
  layers: Array<{ layer: string; role: string }>;
}) {
  return (
    <figure className="mt-3 overflow-x-auto border border-border bg-card p-4">
      <figcaption className="mb-3 text-sm font-medium">{title}</figcaption>
      <ol className="flex min-w-[640px] items-stretch gap-2">
        {layers.map((layer, index) => (
          <li key={layer.layer} className="flex min-w-0 flex-1 items-stretch gap-2">
            <div className="flex-1 border border-border bg-muted/40 px-3 py-2">
              <p className="font-mono text-[11px] text-muted-foreground">{String(index + 1).padStart(2, "0")}</p>
              <p className="mt-1 text-sm font-medium">{layer.layer.replace(/^\d+\s*·\s*/, "")}</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{layer.role}</p>
            </div>
            {index < layers.length - 1 ? (
              <span className="self-center font-mono text-muted-foreground" aria-hidden="true">→</span>
            ) : null}
          </li>
        ))}
      </ol>
    </figure>
  );
}
