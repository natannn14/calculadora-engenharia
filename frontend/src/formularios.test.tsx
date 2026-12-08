/* oxlint-disable react/jsx-key -- os elementos abaixo são casos de teste, não uma lista renderizada */
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AlgebraForm } from './components/AlgebraForm';
import { BasicoForm } from './components/BasicoForm';
import { BeamForm } from './components/BeamForm';
import { CientificoForm } from './components/CientificoForm';
import { ComplexosForm } from './components/ComplexosForm';
import { MatrizesForm } from './components/MatrizesForm';

const responder = () => {
  const fetchFalso = vi.fn().mockImplementation(async () => new Response(JSON.stringify({ result: 'ok' })));
  vi.stubGlobal('fetch', fetchFalso);
  return fetchFalso;
};

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('rótulos dos campos', () => {
  it('cada campo da viga é encontrado pelo seu rótulo', () => {
    render(<BeamForm />);

    expect(screen.getByLabelText('Comprimento da viga')).toHaveValue('6');
    expect(screen.getByLabelText('Carga distribuída')).toHaveValue('10');
  });

  it('listas de opções e células de matriz têm nome', () => {
    render(<MatrizesForm />);

    expect(screen.getByLabelText('Operação')).toBeInTheDocument();
    expect(screen.getByLabelText('Matriz A, linha 2, coluna 3')).toBeInTheDocument();
  });

  it('a escolha entre graus e radianos informa qual está marcada', async () => {
    render(<CientificoForm />);

    expect(screen.getByRole('radio', { name: 'Graus' })).toBeChecked();
    await userEvent.click(screen.getByRole('radio', { name: 'Radianos' }));
    expect(screen.getByRole('radio', { name: 'Radianos' })).toBeChecked();
  });
});

it('na álgebra não há teclas de tarefa que não fariam nada', () => {
  render(<AlgebraForm />);

  expect(screen.queryByRole('button', { name: 'Derivar' })).toBeNull();
});

describe('Enter calcula', () => {
  it.each([
    ['viga', <BeamForm />, 'Comprimento da viga', '/api/templates/beam'],
    ['básica', <BasicoForm />, 'Valor A', '/api/basico/calcular'],
    ['científica', <CientificoForm />, 'Ângulo', '/api/cientifico/calcular'],
    ['complexos', <ComplexosForm />, 'Módulo (R)', '/api/complexos'],
    ['álgebra (campo de expressão)', <AlgebraForm />, 'Expressão', '/api/symbolic'],
  ])('na calculadora %s', async (nome, tela, rotulo, rota) => {
    const fetchFalso = responder();
    const usuario = userEvent.setup();
    render(tela);
    if (nome === 'complexos') {
      await usuario.selectOptions(screen.getByLabelText('Operação'), 'to_rect');
      await usuario.type(screen.getByLabelText('Ângulo (°)'), '90');
    }

    await usuario.type(screen.getByLabelText(rotulo), '1{Enter}');

    expect(fetchFalso).toHaveBeenCalledTimes(1);
    expect(fetchFalso.mock.calls[0][0]).toContain(rota);
  });
});

describe('campos vazios não viram zero', () => {
  it.each([
    ['básica', <BasicoForm />, 'Valor A', 'Calcular'],
    ['científica', <CientificoForm />, 'Ângulo', 'Calcular'],
  ])('na calculadora %s', async (_nome, tela, rotulo, botao) => {
    const fetchFalso = responder();
    const usuario = userEvent.setup();
    render(tela);

    await usuario.clear(screen.getByLabelText(rotulo));
    await usuario.click(screen.getByRole('button', { name: botao }));

    expect(screen.getByText('Preencha com um número.')).toBeInTheDocument();
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it('nos complexos', async () => {
    const fetchFalso = responder();
    render(<ComplexosForm />);

    await userEvent.click(screen.getByRole('button', { name: 'Calcular' }));

    expect(screen.getAllByText('Preencha com um número.')).toHaveLength(4);
    expect(fetchFalso).not.toHaveBeenCalled();
  });
});

describe('servidor com problema', () => {
  const calcular = () => fireEvent.click(screen.getByRole('button', { name: 'Calcular viga' }));
  const avancar = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

  it('sem rede, explica em português o que fazer', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    render(<BeamForm />);

    calcular();

    expect(await screen.findByText(/Não foi possível falar com o servidor/)).toBeInTheDocument();
    expect(screen.queryByText('Failed to fetch')).toBeNull();
  });

  it('avisa quando demora e desiste depois de um minuto', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', vi.fn((_url, opcoes: RequestInit) => new Promise((_ok, falhar) => {
      opcoes.signal!.addEventListener('abort', () => falhar(opcoes.signal!.reason));
    })));
    render(<BeamForm />);

    calcular();
    await avancar(5_000);
    expect(screen.getByRole('status')).toHaveTextContent('Ainda calculando');

    await avancar(60_000);
    expect(screen.getByText(/O servidor demorou demais/)).toBeInTheDocument();
  });
});
