import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EstatisticaForm } from './EstatisticaForm';

function apiFalsa() {
  const fetchFalso = vi.fn().mockImplementation(async () => new Response(JSON.stringify({ resultado: 1 })));
  vi.stubGlobal('fetch', fetchFalso);
  return fetchFalso;
}

const enviado = (fetchFalso: ReturnType<typeof apiFalsa>) => JSON.parse(fetchFalso.mock.calls[0][1].body);

afterEach(() => vi.unstubAllGlobals());

async function abrir(tarefa: string) {
  const usuario = userEvent.setup();
  render(<EstatisticaForm />);
  await usuario.selectOptions(screen.getByRole('combobox'), tarefa);
  const trocar = async (campo: HTMLElement, texto: string) => {
    await usuario.tripleClick(campo);
    await usuario.keyboard(texto);
  };
  const calcular = () => usuario.click(screen.getByRole('button', { name: 'Calcular' }));
  return { usuario, trocar, calcular };
}

describe('EstatisticaForm: números digitados', () => {
  it('aceita negativo, ponto e vírgula', async () => {
    const fetchFalso = apiFalsa();
    const { trocar, calcular } = await abrir('normal_cdf');
    // Valores iniciais: média 0, desvio 1, x 0
    const [media, x] = screen.getAllByDisplayValue('0');
    const desvio = screen.getByDisplayValue('1');

    await trocar(media, '-2');
    await trocar(desvio, '0.5');
    await trocar(x, '-1,25');
    await calcular();

    expect(enviado(fetchFalso)).toMatchObject({ media: -2, desvio: 0.5, x: -1.25 });
  });

  it('com um campo vazio avisa, sem chamar a API', async () => {
    const fetchFalso = apiFalsa();
    const { trocar, calcular } = await abrir('normal_cdf');

    await trocar(screen.getByDisplayValue('1'), '{Backspace}');
    await calcular();

    expect(screen.getByText('Preencha com um número.')).toBeInTheDocument();
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it('na lista, o ponto e vírgula permite usar vírgula como decimal', async () => {
    const fetchFalso = apiFalsa();
    const { trocar, calcular } = await abrir('media');

    await trocar(screen.getByDisplayValue('1.5, 2.0, 3.5, 4.0'), '1,5; -2; 3.25');
    await calcular();

    expect(enviado(fetchFalso).dados).toEqual([1.5, -2, 3.25]);
  });

  it('não descarta em silêncio um item da lista que não é número', async () => {
    const fetchFalso = apiFalsa();
    const { trocar, calcular } = await abrir('media');

    await trocar(screen.getByDisplayValue('1.5, 2.0, 3.5, 4.0'), '1, dois, 3');
    await calcular();

    expect(screen.getByText('"dois" não é um número.')).toBeInTheDocument();
    expect(fetchFalso).not.toHaveBeenCalled();
  });
});
