/** Os pontos dos diagramas, no mesmo formato que POST /api/templates/beam devolve. */
export interface PontosDaViga {
  positions: number[];
  shearDiagram: number[];
  momentDiagram: number[];
}

/** Usado só no exemplo da home, que não chama a API. */
export function pontosDaViga(vao: number, carga: number, partes = 50): PontosDaViga {
  const positions = Array.from({ length: partes + 1 }, (_, i) => (vao * i) / partes);
  return {
    positions,
    shearDiagram: positions.map((x) => (carga * vao) / 2 - carga * x),
    momentDiagram: positions.map((x) => (carga * vao * x) / 2 - (carga * x * x) / 2),
  };
}

/** Número como se escreve em português: duas casas, ou três algarismos quando é menor que 1. */
export function numeroBr(valor: number) {
  return valor.toLocaleString('pt-BR', Math.abs(valor) < 1 ? { maximumSignificantDigits: 3 } : { maximumFractionDigits: 2 });
}
