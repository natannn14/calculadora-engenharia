import { createElement as el, type ReactNode } from 'react';

/*
 * Converte para MathML (desenhado pelo próprio navegador) só os comandos LaTeX usados
 * na biblioteca. O teste confere todas as fórmulas do arquivo de dados.
 */
const LETRAS: Record<string, string> = {
  sigma: 'σ', varepsilon: 'ε', delta: 'δ', Delta: 'Δ', theta: 'θ', pi: 'π', det: 'det', cos: 'cos', sin: 'sin',
};
const SINAIS: Record<string, string> = { cdot: '⋅', pm: '±', neq: '≠', int: '∫', sum: '∑' };

function converter(latex: string): ReactNode[] {
  const pecas = latex.match(/\\[a-zA-Z]+|\\.|\d+|\S/g) ?? [];
  let i = 0;
  let chave = 0;
  const no = (tag: string, props: object, ...filhos: ReactNode[]) => el(tag, { key: chave++, ...props }, ...filhos);

  function sequencia(): ReactNode[] {
    const itens: ReactNode[] = [];
    while (i < pecas.length && pecas[i] !== '}') itens.push(comIndices());
    return itens;
  }

  function grupo(): ReactNode {
    if (pecas[i] !== '{') return atomo();
    i++;
    const palavra = pecas.slice(i, i + 3).join('');
    if (palavra === 'max' && pecas[i + 3] === '}') {
      i += 4;
      return no('mi', {}, palavra);
    }
    const itens = sequencia();
    i++; // fecha a chave
    return no('mrow', {}, ...itens);
  }

  function atomo(): ReactNode {
    const peca = pecas[i++];
    if (peca === undefined) throw new Error('equação incompleta');
    if (peca === '{') { i--; return grupo(); }
    if (/^\d/.test(peca)) return no('mn', {}, peca);
    if (/^[a-zA-Z]$/.test(peca)) return no('mi', {}, peca);
    if (!peca.startsWith('\\')) return no('mo', {}, peca === '-' ? '−' : peca);

    const nome = peca.slice(1);
    if (nome === 'frac') return no('mfrac', {}, grupo(), grupo());
    if (nome === 'sqrt') return no('msqrt', {}, grupo());
    if (nome === 'vec' || nome === 'bar') {
      return no('mover', { accent: 'true' }, grupo(), no('mo', {}, nome === 'vec' ? '→' : '¯'));
    }
    if (nome === ',') return no('mspace', { width: '0.2em' });
    if (nome === 'quad') return no('mspace', { width: '1em' });
    if (nome in LETRAS) return no('mi', {}, LETRAS[nome]);
    if (nome in SINAIS) return no('mo', {}, SINAIS[nome]);
    throw new Error(`comando desconhecido: ${peca}`);
  }

  function comIndices(): ReactNode {
    const somatorio = pecas[i] === '\\sum';
    const base = atomo();
    let sub: ReactNode;
    let sup: ReactNode;
    while (pecas[i] === '_' || pecas[i] === '^') {
      if (pecas[i++] === '_') sub = grupo();
      else sup = grupo();
    }
    if (sub && sup) return no(somatorio ? 'munderover' : 'msubsup', {}, base, sub, sup);
    if (sub) return no('msub', {}, base, sub);
    if (sup) return no('msup', {}, base, sup);
    return base;
  }

  return sequencia();
}

export function Equacao({ latex }: { latex: string }) {
  let itens: ReactNode[];
  try {
    itens = converter(latex);
  } catch {
    return <code>{latex}</code>;
  }
  return <div className="equacao">{el('math', { display: 'block' }, ...itens)}</div>;
}
