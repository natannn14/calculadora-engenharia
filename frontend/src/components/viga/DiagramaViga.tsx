import { useEffect, useRef, useState } from 'react';
import { numeroBr, type PontosDaViga } from './pontos';

/** Largura disponível em pixels, para o desenho não encolher o texto no celular. */
function useLargura() {
  const ref = useRef<HTMLDivElement>(null);
  const [largura, setLargura] = useState(720);

  useEffect(() => {
    const elemento = ref.current;
    if (!elemento || typeof ResizeObserver === 'undefined') return;
    const observador = new ResizeObserver(([entrada]) => {
      setLargura(Math.round(Math.min(780, Math.max(260, entrada.contentRect.width))));
    });
    observador.observe(elemento);
    return () => observador.disconnect();
  }, []);

  return [ref, largura] as const;
}

interface Props {
  /** Texto do vão e da carga, já formatados; "?" enquanto o campo não tem número válido. */
  vao: string;
  carga: string;
  /** Sem pontos, desenha só a viga carregada. */
  pontos?: PontosDaViga;
}

export function DiagramaViga({ vao, carga, pontos }: Props) {
  const [ref, w] = useLargura();
  const x0 = 24;
  const x1 = w - 24;
  const meio = w / 2;
  const setas = w < 500 ? 8 : 12;

  let descricao = `Viga de ${vao} m apoiada nas duas pontas, com carga distribuída de ${carga} kN/m.`;
  let diagramas = null;

  if (pontos) {
    const { positions, shearDiagram: v, momentDiagram: m } = pontos;
    const fim = positions[positions.length - 1];
    const vMax = Math.max(...v.map(Math.abs));
    const mMax = Math.max(...m);
    const X = (x: number) => x0 + ((x1 - x0) * x) / fim;
    const zeroV = 262;
    const zeroM = 392;
    const Yv = (valor: number) => zeroV - (55 * valor) / vMax;   // cortante positivo para cima
    const Ym = (valor: number) => zeroM + (105 * valor) / mMax;  // momento do lado tracionado
    const area = (valores: number[], zero: number, Y: (valor: number) => number) =>
      `M${x0} ${zero} ${valores.map((valor, i) => `L${X(positions[i]).toFixed(1)} ${Y(valor).toFixed(1)}`).join(' ')} L${x1} ${zero}Z`;

    descricao += ` Esforço cortante de ${numeroBr(v[0])} a ${numeroBr(v[v.length - 1])} kN e momento fletor máximo de ${numeroBr(mMax)} kN·m no meio do vão.`;
    diagramas = (
      <>
        <text x={x0} y={183} className="titulo">Esforço cortante (kN)</text>
        <path d={area(v, zeroV, Yv)} className="area" />
        <line x1={x0} y1={zeroV} x2={x1} y2={zeroV} className="eixo" />
        <text x={x0 + 8} y={Yv(v[0]) - 4} className="forte">+{numeroBr(v[0])}</text>
        <text x={x1 - 8} y={Yv(v[v.length - 1]) + 16} textAnchor="end" className="forte">{numeroBr(v[v.length - 1])}</text>

        <text x={x0} y={366} className="titulo">Momento fletor (kN·m)</text>
        <path d={area(m, zeroM, Ym)} className="area" />
        <line x1={x0} y1={zeroM} x2={x1} y2={zeroM} className="eixo" />
        <text x={meio} y={zeroM + 128} textAnchor="middle" className="forte">{numeroBr(mMax)} no meio do vão</text>
      </>
    );
  }

  return (
    <div ref={ref}>
      <svg viewBox={`0 0 ${w} ${pontos ? 528 : 164}`} className="diagrama" role="img" aria-label={descricao}>
        {pontos && <line x1={meio} y1={82} x2={meio} y2={497} className="guia" />}

        <text x={meio} y={20} textAnchor="middle" className="forte carga">w = {carga} kN/m</text>
        <line x1={x0} y1={32} x2={x1} y2={32} className="traco-carga" />
        {Array.from({ length: setas + 1 }, (_, i) => {
          const x = x0 + ((x1 - x0) * i) / setas;
          return (
            <g key={i}>
              <line x1={x} y1={32} x2={x} y2={66} className="traco-carga" />
              <path d={`M${x} 72 l-4 -9 h8z`} className="ponta-carga" />
            </g>
          );
        })}

        {/* A é apoio fixo e B é móvel (sobre roletes) */}
        <rect x={x0} y={73} width={x1 - x0} height={9} className="viga" />
        <path d={`M${x0} 82 l-13 21 h26z`} className="apoio" />
        <path d={`M${x1} 82 l-13 16 h26z`} className="apoio" />
        <circle cx={x1 - 8} cy={102} r={3.5} className="apoio" />
        <circle cx={x1 + 8} cy={102} r={3.5} className="apoio" />
        <text x={x0} y={122} textAnchor="middle" className="forte">A</text>
        <text x={x1} y={122} textAnchor="middle" className="forte">B</text>

        <line x1={x0} y1={146} x2={x1} y2={146} className="cota" />
        <line x1={x0} y1={138} x2={x0} y2={154} className="cota" />
        <line x1={x1} y1={138} x2={x1} y2={154} className="cota" />
        <rect x={meio - 46} y={136} width={92} height={20} className="fundo" />
        <text x={meio} y={151} textAnchor="middle" className="forte">L = {vao} m</text>

        {diagramas}
      </svg>
    </div>
  );
}
