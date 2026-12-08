import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SymbolicForm } from './SymbolicForm';

function responder(status: number, corpo: unknown) {
  const fetchFalso = vi.fn().mockResolvedValue(new Response(JSON.stringify(corpo), { status }));
  vi.stubGlobal('fetch', fetchFalso);
  return fetchFalso;
}

afterEach(() => vi.unstubAllGlobals());

describe('SymbolicForm', () => {
  it('mostra o resultado e os passos no formato que POST /api/symbolic devolve', async () => {
    // Mesmo formato conferido no backend por RotasApiTest.simbolico
    const fetchFalso = responder(200, {
      result: '2*x',
      input: 'x^2',
      task: 'derive',
      steps: ['Derivar x^2 em relação a x', 'Resultado: 2*x'],
    });
    const usuario = userEvent.setup();
    render(<SymbolicForm />);

    await usuario.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('2*x')).toBeInTheDocument();
    expect(screen.getByText('Derivar x^2 em relação a x')).toBeInTheDocument();
    expect(fetchFalso.mock.calls[0][0]).toMatch(/\/api\/symbolic$/);
  });

  it('mostra a mensagem de erro que vem em warnings', async () => {
    responder(400, {
      result: 'Erro no cálculo',
      warnings: [{ code: 'ERROR', message: 'Tarefa desconhecida: x', severity: 'ERROR' }],
    });
    const usuario = userEvent.setup();
    render(<SymbolicForm />);

    await usuario.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(await screen.findByText('Tarefa desconhecida: x')).toBeInTheDocument();
  });

  it('o botão "log" insere o logaritmo de base 10, e a tela explica log e ln', async () => {
    const usuario = userEvent.setup();
    render(<SymbolicForm />);

    await usuario.click(screen.getByRole('button', { name: 'Limpar' }));
    await usuario.click(screen.getByRole('button', { name: 'log' }));

    expect(screen.getByPlaceholderText('Digite a expressão...')).toHaveValue('log10(');
    expect(screen.getByText(/O botão log usa base 10/)).toBeInTheDocument();
  });

  it('as teclas que trocam a tarefa mudam a tarefa escolhida', async () => {
    const usuario = userEvent.setup();
    render(<SymbolicForm />);

    await usuario.click(screen.getByRole('button', { name: 'Fatorar' }));

    expect(screen.getByLabelText('Tarefa')).toHaveValue('factor');
  });
});
