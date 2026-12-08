export function BeamSchematic({ span, load }: { span: number; load: number }) {
  const w = 400; const h = 120; const margin = 48; const beamY = 72; const beamLeft = margin; const beamRight = w - margin; const beamLen = beamRight - beamLeft;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", maxHeight: 140 }} aria-label="Esquema da viga bi-apoiada" className="mt-[var(--spacing-md)]">
      <line x1={beamLeft} y1={beamY} x2={beamRight} y2={beamY} stroke="var(--color-text-primary)" strokeWidth="3" />
      <polygon points={`${beamLeft},${beamY} ${beamLeft - 11},${beamY + 20} ${beamLeft + 11},${beamY + 20}`} fill="var(--color-secondary)" opacity="0.9" />
      <polygon points={`${beamRight},${beamY} ${beamRight - 11},${beamY + 20} ${beamRight + 11},${beamY + 20}`} fill="var(--color-secondary)" opacity="0.9" />
      {Array.from({ length: 10 }, (_, i) => {
        const x = beamLeft + (beamLen / 10) * (i + 0.5);
        return (
          <g key={i}>
            <line x1={x} y1={beamY - 28} x2={x} y2={beamY - 5} stroke="var(--color-danger)" strokeWidth="1.5" />
            <polygon points={`${x},${beamY - 5} ${x - 3},${beamY - 11} ${x + 3},${beamY - 11}`} fill="var(--color-danger)" />
          </g>
        );
      })}
      <line x1={beamLeft} y1={beamY - 28} x2={beamRight} y2={beamY - 28} stroke="var(--color-danger)" strokeWidth="1.5" />
      <text x={w / 2} y={beamY + 42} textAnchor="middle" fontSize="11" fill="var(--color-text-secondary)" className="font-mono-data">L = {span} m</text>
      <text x={w / 2} y={beamY - 36} textAnchor="middle" fontSize="11" fill="var(--color-danger)" className="font-mono-data">w = {load} kN/m</text>
      <text x={beamLeft} y={beamY + 42} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--color-secondary)" className="font-mono-code">A</text>
      <text x={beamRight} y={beamY + 42} textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--color-secondary)" className="font-mono-code">B</text>
    </svg>
  );
}
