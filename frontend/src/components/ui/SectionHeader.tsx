export function SectionHeader({ title, subtitle }: { title: string, subtitle?: string }) {
  return (
    <header className="mt-2">
      <h1 className="text-[clamp(26px,3.5vw,36px)]">{title}</h1>
      {subtitle && <p className="intro">{subtitle}</p>}
    </header>
  );
}
