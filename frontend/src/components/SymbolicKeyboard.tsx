import type { SymbolicTask } from "../types";

/** Teclas que escolhem a tarefa; só aparecem na tela que aceita essa troca. */
const TAREFAS: { label: string; task: SymbolicTask; nome: string }[] = [
  { label: "lim", task: "limit", nome: "Calcular limite" },
  { label: "d/dx", task: "derive", nome: "Derivar" },
  { label: "∫", task: "integrate", nome: "Integrar" },
  { label: "expandir", task: "expand", nome: "Expandir" },
  { label: "fatorar", task: "factor", nome: "Fatorar" },
];

const TECLAS: { label: string; texto: string; nome?: string }[] = [
  { label: "x", texto: "x" },
  { label: "y", texto: "y" },
  { label: "(", texto: "(", nome: "Abrir parêntese" },
  { label: ")", texto: ")", nome: "Fechar parêntese" },
  { label: "sen", texto: "sin(" },
  { label: "cos", texto: "cos(" },
  { label: "tg", texto: "tan(" },
  { label: "ln", texto: "ln(" },
  { label: "log", texto: "log10(" },
  { label: "√", texto: "sqrt(", nome: "Raiz quadrada" },
  { label: "x²", texto: "^2", nome: "Ao quadrado" },
  { label: "xⁿ", texto: "^", nome: "Elevado a" },
  { label: "π", texto: "pi", nome: "Pi" },
  { label: "e", texto: "E" },
  { label: "∞", texto: "Infinity", nome: "Infinito" },
];

interface Props {
  onInsert: (text: string) => void;
  onBackspace: () => void;
  onTask?: (task: SymbolicTask) => void;
}

export function SymbolicKeyboard({ onInsert, onBackspace, onTask }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <div className="teclado">
        {onTask && TAREFAS.map((t) => (
          <button key={t.task} type="button" className={`tecla font-bold ${t.label.length > 4 ? "dupla" : ""}`} aria-label={t.nome} onClick={() => onTask(t.task)}>
            {t.label}
          </button>
        ))}
        {TECLAS.map((t) => (
          <button key={t.label} type="button" className="tecla" aria-label={t.nome} onClick={() => onInsert(t.texto)}>
            {t.label}
          </button>
        ))}
        <button type="button" className="tecla" aria-label="Apagar o último caractere" onClick={onBackspace}>⌫</button>
      </div>
      <p className="intro">
        O botão log usa base 10 e insere log10(. O botão ln usa base e. Ao digitar, escreva log10( ou ln(,
        porque log( sozinho é o logaritmo natural. Nas respostas, Log é o logaritmo natural.
      </p>
    </div>
  );
}
