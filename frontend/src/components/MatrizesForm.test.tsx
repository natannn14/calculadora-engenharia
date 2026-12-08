import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MatrizesForm } from './MatrizesForm';

afterEach(() => vi.unstubAllGlobals());

async function calcular(resultado: string) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ resultado }))));
  const usuario = userEvent.setup();
  render(<MatrizesForm />);
  await usuario.click(screen.getByRole('button', { name: 'Computar' }));
}

describe('MatrizesForm', () => {
  it('mostra o valor calculado sem precisar abrir o passo a passo', async () => {
    await calcular('-2.0');

    expect(await screen.findByText('-2.0')).toBeInTheDocument();
  });

  it('mostra uma matriz linha por linha', async () => {
    await calcular('{{1.0,2.0},{3.0,4.0}}');

    const valor = await screen.findByText(/\[1\.0,2\.0\]/);
    expect(valor.textContent).toBe('[\n  [1.0,2.0],\n  [3.0,4.0]\n]');
  });
});
