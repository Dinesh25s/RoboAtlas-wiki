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
      <p className="text-sm font-medium text-primary">{kicker}</p>
      <h1 className="mt-2 text-4xl leading-tight sm:text-5xl">{title}</h1>
      {children ? <div className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">{children}</div> : null}
    </header>
  );
}
