import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { describe, it, expect, vi } from 'vitest';

// Mock window.matchMedia since jsdom doesn't support it
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

function abrir(rota: string) {
  return render(
    <MemoryRouter initialEntries={[rota]}>
      <App />
    </MemoryRouter>,
  );
}

describe('App', () => {
  it('a home tem uma ação principal que leva ao cálculo de viga', async () => {
    const usuario = userEvent.setup();
    abrir('/');

    // A home é carregada sob demanda (lazy).
    await usuario.click(await screen.findByRole('link', { name: 'Calcular uma viga' }, { timeout: 5000 }));

    expect(await screen.findByRole('button', { name: 'Calcular viga' }, { timeout: 5000 })).toBeInTheDocument();
  }, 20_000); // duas telas carregadas sob demanda, com os outros testes rodando em paralelo

  it('a home aponta para o código no GitHub', async () => {
    abrir('/');

    expect(await screen.findByRole('link', { name: 'Ver código' })).toHaveAttribute(
      'href',
      'https://github.com/natannn14/calculadora-engenharia',
    );
  });

  it('não oferece módulos que ainda não existem', async () => {
    abrir('/');
    await screen.findByRole('link', { name: 'Calcular uma viga' });

    expect(screen.queryByText(/em breve|Ferramentas|Configurações|Física|referências normativas/i)).toBeNull();
  });
});
