import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import formulas from '../../knowledge/formulas/index.json';
import { Equacao } from './formula';

const desenhar = (latex: string) => render(<Equacao latex={latex} />).container;

describe('equações da biblioteca', () => {
  it.each(formulas.map((f) => [f.id, f.equationLaTeX]))('%s vira MathML sem sobrar comando', (_id, latex) => {
    const tela = desenhar(latex);

    expect(tela.querySelector('math')).not.toBeNull();
    expect(tela.textContent).not.toMatch(/[\\{}^_]/);
  });

  it('monta frações, raízes, índices e expoentes', () => {
    const tela = desenhar(String.raw`x_1 = \frac{\sqrt{b^2}}{2a} + \sum_{i=1}^{n} M_{max}`);

    expect(tela.querySelector('mfrac > mrow > msqrt msup')).not.toBeNull();
    expect(tela.querySelector('msub')?.textContent).toBe('x1');
    expect(tela.querySelector('munderover')?.textContent).toBe('∑i=1n');
    expect(tela.textContent).toContain('max');
  });

  it('com um comando que não conhece, mostra o texto original em vez de inventar', () => {
    const tela = desenhar(String.raw`\iiint f`);

    expect(tela.querySelector('math')).toBeNull();
    expect(tela.textContent).toBe(String.raw`\iiint f`);
  });
});
