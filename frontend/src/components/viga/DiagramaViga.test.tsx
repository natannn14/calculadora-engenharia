import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BeamForm } from '../BeamForm';
import { pontosDaViga } from './pontos';

afterEach(() => vi.unstubAllGlobals());

// Mesmo formato de BeamService; a física dos pontos é conferida em BeamServiceTest.
const resposta = {
  result: 'Mmax = 7,59 kN·m, Vmax = 6,75 kN',
  intermediateResults: [{ symbol: 'Mmax', name: 'Momento Fletor Máximo', value: 7.59375, unit: 'kN·m' }],
  calculationSteps: [{ index: 1, description: 'Dados: L = 4,5 m, w = 3 kN/m' }],
  graphs: [{ type: 'BEAM_DIAGRAM', data: pontosDaViga(4.5, 3) }],
};

describe('diagramas da viga', () => {
  it('desenha os valores que a API devolveu e apaga quando os dados mudam', async () => {
    vi.stubGlobal('fetch', vi.fn().mockImplementation(async () => new Response(JSON.stringify(resposta))));
    const usuario = userEvent.setup();
    render(<BeamForm />);

    await usuario.click(screen.getByRole('button', { name: 'Calcular viga' }));

    const desenho = await screen.findByRole('img', { name: /momento fletor máximo de 7,59 kN·m/ });
    expect(desenho).toHaveTextContent('+6,75');
    expect(desenho).toHaveTextContent('-6,75');
    expect(screen.getByRole('row', { name: 'Momento máximo 7,59 kN·m' })).toBeInTheDocument();
    expect(screen.getByText('Dados: L = 4,5 m, w = 3 kN/m')).toBeInTheDocument();

    await usuario.type(screen.getByLabelText('Carga distribuída'), '0');

    expect(screen.queryByRole('row')).toBeNull();
    expect(screen.queryByRole('img', { name: /momento/ })).toBeNull();
  });

  it('o exemplo local segue as mesmas fórmulas', () => {
    const { shearDiagram, momentDiagram } = pontosDaViga(6, 10);

    expect([shearDiagram[0], shearDiagram[25], shearDiagram[50]]).toEqual([30, 0, -30]);
    expect([momentDiagram[0], momentDiagram[25], momentDiagram[50]]).toEqual([0, 45, 0]);
  });
});
