import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BeamForm } from './BeamForm';

function apiFalsa() {
  const fetchFalso = vi.fn().mockImplementation(async () => new Response(JSON.stringify({ result: 'ok' })));
  vi.stubGlobal('fetch', fetchFalso);
  return fetchFalso;
}

const enviado = (fetchFalso: ReturnType<typeof apiFalsa>) => JSON.parse(fetchFalso.mock.calls[0][1].body);

afterEach(() => vi.unstubAllGlobals());

/** Substitui o valor inicial do vão (6) pelo texto digitado, tecla a tecla. */
async function digitarVao(texto: string) {
  const usuario = userEvent.setup();
  render(<BeamForm />);
  const campo = screen.getByDisplayValue('6');
  await usuario.tripleClick(campo);
  await usuario.keyboard(texto);
  return { usuario, campo };
}

const calcular = (usuario: ReturnType<typeof userEvent.setup>) =>
  usuario.click(screen.getByRole('button', { name: 'Calcular Viga' }));

describe('BeamForm: números digitados', () => {
  it.each([
    ['4.5', 4.5],
    ['4,5', 4.5],
    ['0.5', 0.5],
    ['10.05', 10.05],
  ])('"%s" é enviado como %s', async (texto, valor) => {
    const fetchFalso = apiFalsa();
    const { usuario, campo } = await digitarVao(texto);

    expect(campo).toHaveValue(texto);
    await calcular(usuario);

    expect(enviado(fetchFalso).span.value).toBe(valor);
  });

  it('mantém o sinal de um número negativo e avisa, sem chamar a API', async () => {
    const fetchFalso = apiFalsa();
    const { usuario, campo } = await digitarVao('-3');

    expect(campo).toHaveValue('-3');
    await calcular(usuario);

    expect(screen.getByText('Use um número maior que zero.')).toBeInTheDocument();
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it('com o campo vazio avisa, sem chamar a API', async () => {
    const fetchFalso = apiFalsa();
    const { usuario, campo } = await digitarVao('{Backspace}');

    expect(campo).toHaveValue('');
    await calcular(usuario);

    expect(screen.getByText('Preencha com um número.')).toBeInTheDocument();
    expect(fetchFalso).not.toHaveBeenCalled();
  });
});
