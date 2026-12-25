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
      {kicker ? <p className="text-sm text-muted-foreground">{kicker}</p> : null}
      <h1 className="mt-1 text-[2rem] leading-tight md:text-[2.4rem]">{title}</h1>
      {children ? <div className="mt-3 max-w-3xl text-base leading-7 text-muted-foreground">{children}</div> : null}
    </header>
  );
}
