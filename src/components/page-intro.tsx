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
    <header className="pb-6">
      {kicker ? <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">{kicker}</p> : null}
      <h1 className="mt-2 text-[2.2rem] font-medium leading-[1.02] md:text-[3.2rem]">{title}</h1>
      {children ? <div className="mt-3 max-w-3xl text-base leading-7 text-muted-foreground">{children}</div> : null}
    </header>
  );
}
