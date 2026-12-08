/**
 * Lê o que a pessoa digitou. Aceita vírgula ou ponto como decimal e sinal de menos.
 * Devolve null se o texto não for um número (inclusive vazio).
 */
export function lerNumero(texto: string): number | null {
  const limpo = texto.trim().replace('−', '-').replace(',', '.');
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(limpo)) return null;
  const valor = Number(limpo);
  return Number.isFinite(valor) ? valor : null;
}

/**
 * Lê uma lista de números. Os itens são separados por vírgula; se houver ponto e vírgula
 * no texto, ele é o separador, e a vírgula vale como decimal.
 */
export function lerLista(texto: string): { valores: number[] } | { erro: string } {
  const separador = texto.includes(';') ? ';' : ',';
  const itens = texto.split(separador).map((item) => item.trim()).filter(Boolean);
  if (itens.length === 0) return { erro: 'Informe pelo menos um número.' };

  const valores: number[] = [];
  for (const item of itens) {
    const valor = lerNumero(item);
    if (valor === null) return { erro: `"${item}" não é um número.` };
    valores.push(valor);
  }
  return { valores };
}
