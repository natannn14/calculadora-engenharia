import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EngineResultView } from './EngineResultView';

describe('EngineResultView', () => {
  it('não mostra botões nem gráficos que não fazem nada', () => {
    // Campos que o BeamService realmente envia
    render(
      <EngineResultView
        result={{
          result: 'Mmax = 45.00 kN·m',
          usedFormulaId: 'momento-fletor',
          graphs: [{ type: 'BEAM_DIAGRAM', data: {} }],
        }}
      />,
    );

    expect(screen.getByText('Mmax = 45.00 kN·m')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByText(/em desenvolvimento|em breve/i)).toBeNull();
  });

  it('apresenta o erro com um título legível em vez do código interno', () => {
    render(
      <EngineResultView
        result={{ result: 'Erro', warnings: [{ code: 'HTTP_ERROR', message: 'Divisão por zero', severity: 'ERROR' }] }}
      />,
    );

    expect(screen.getByText('Não foi possível calcular')).toBeInTheDocument();
    expect(screen.getByText('Divisão por zero')).toBeInTheDocument();
    expect(screen.queryByText('HTTP_ERROR')).toBeNull();
  });
});
