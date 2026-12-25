export function PageIntro({
  kicker,
  title,
  children,
}: {
  kicker: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="max-w-3xl">
      <p className="font-mono text-xs uppercase tracking-[0.22em] text-brass">{kicker}</p>
      <h1 className="mt-3 text-4xl leading-[0.95] sm:text-6xl">{title}</h1>
      {children ? <div className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">{children}</div> : null}
    </header>
  );
}
