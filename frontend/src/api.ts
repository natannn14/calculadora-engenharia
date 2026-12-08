import { useRef, useState } from 'react';
import type { EngineResult } from './core/types/engine';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080';
const AVISO_DE_DEMORA = 4_000;
const PRAZO = 60_000;

/* eslint-disable @typescript-eslint/no-explicit-any -- cada rota devolve um formato */
export type Adaptador = (dados: any) => EngineResult;

/** Converte os formatos simples das rotas ({resultado, passos} ou {result, steps}). */
export const adaptarPadrao: Adaptador = (dados) => {
  const passos: string[] | undefined = dados.passos ?? dados.steps;
  const calculationSteps = dados.calculationSteps
    ?? (passos && [passos].flat().map((description, i) => ({ index: i + 1, description })));
  return { ...dados, result: dados.result ?? dados.resultado, calculationSteps };
};

const falha = (message: string): EngineResult => ({
  result: 'Erro',
  warnings: [{ code: 'ERROR', message, severity: 'ERROR' }],
});

/** Chamada à API com aviso de demora, prazo e mensagens para o usuário. */
export function useCalculo() {
  const [resultado, setResultado] = useState<EngineResult | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [demorando, setDemorando] = useState(false);
  const pedidoAtual = useRef(0);

  function limpar() {
    pedidoAtual.current++;
    setResultado(null);
    setCarregando(false);
    setDemorando(false);
  }

  async function calcular(caminho: string, corpo: unknown, adaptar: Adaptador = adaptarPadrao) {
    limpar();
    const meuPedido = pedidoAtual.current;
    setCarregando(true);

    const cancelamento = new AbortController();
    const aviso = setTimeout(() => setDemorando(true), AVISO_DE_DEMORA);
    const prazo = setTimeout(() => cancelamento.abort(), PRAZO);

    let novo: EngineResult;
    try {
      const resposta = await fetch(`${API}${caminho}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(corpo),
        signal: cancelamento.signal,
      });
      const dados = await resposta.json().catch(() => null);
      if (!dados) novo = falha(`O servidor respondeu de um jeito inesperado (HTTP ${resposta.status}). Tente de novo.`);
      else if (resposta.ok) novo = adaptar(dados);
      else novo = dados.warnings ? dados : falha(dados.erro ?? dados.error ?? `Erro HTTP ${resposta.status}`);
    } catch {
      novo = falha(cancelamento.signal.aborted
        ? 'O servidor demorou demais para responder. Tente de novo.'
        : 'Não foi possível falar com o servidor. Confira sua conexão e tente de novo.');
    } finally {
      clearTimeout(aviso);
      clearTimeout(prazo);
    }

    // Resposta de um pedido antigo (a pessoa já limpou ou mudou os dados) é ignorada.
    if (meuPedido !== pedidoAtual.current) return;
    setResultado(novo);
    setCarregando(false);
    setDemorando(false);
  }

  return { resultado, carregando, demorando, calcular, limpar };
}
