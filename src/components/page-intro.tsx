export function PageIntro({
  kicker,
  title,
  children,
}: {
  kicker?: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="border-b border-border pb-5">
      {kicker ? <p className="text-xs font-medium text-muted-foreground">{kicker}</p> : null}
      <h1 className="mt-1 text-[1.75rem] leading-tight">{title}</h1>
      {children ? <div className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{children}</div> : null}
    </header>
  );
}
