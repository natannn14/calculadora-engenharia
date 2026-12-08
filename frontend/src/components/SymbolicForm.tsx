import { useState } from "react";
import type { SymbolicRequest, SymbolicTask } from "../types";
import { SymbolicKeyboard } from "./SymbolicKeyboard";
import { Card, CardContent, CardHeader, CardFooter, Button, Input, Select, SectionHeader } from "./ui";
import { EngineResultView } from "./engine/EngineResultView";
import { Demora } from "./Demora";
import { useCalculo } from "../api";
import { lerNumero } from "../numero";

export function SymbolicForm() {
  const [task, setTask] = useState<SymbolicTask>("derive");
  const [expr, setExpr] = useState("x^3 * sin(x)");
  const [variable, setVariable] = useState("x");
  const [lowerLimit, setLowerLimit] = useState<string>("0");
  const [upperLimit, setUpperLimit] = useState<string>("1");
  const [subintervals, setSubintervals] = useState<string>("100");
  const { resultado, carregando, demorando, calcular, limpar } = useCalculo();
  const [erro, setErro] = useState("");

  function handleInsert(text: string, newTask?: SymbolicTask) {
    if (newTask) { setTask(newTask); return; }
    setExpr((prev) => prev + text);
  }
  function handleBackspace() { setExpr((prev) => prev.slice(0, -1)); }

  function handleSubmit() {
    if (!expr.trim()) { setErro("Digite uma expressão."); return; }
    setErro("");

    const payload: SymbolicRequest = { task, expr, variable, lang: "pt-BR" };
    if (task === "integral_trapezio" || task === "integral_simpson") {
      const inferior = lerNumero(lowerLimit);
      const superior = lerNumero(upperLimit);
      const partes = lerNumero(subintervals);
      if (inferior === null || superior === null || partes === null || !Number.isInteger(partes) || partes < 1) {
        limpar();
        setErro("Preencha os limites com números e N com um inteiro maior que zero.");
        return;
      }
      payload.lowerLimit = inferior;
      payload.upperLimit = superior;
      payload.subintervals = partes;
    }
    calcular("/api/symbolic", payload);
  }

  const taskOptions = [
    { value: "derive", label: "Derivar" },
    { value: "integrate", label: "Integrar (indefinida)" },
    { value: "simplify", label: "Simplificar" },
    { value: "solve", label: "Resolver equação" },
    { value: "expand", label: "Expandir Polinômio" },
    { value: "factor", label: "Fatorar Expressão" },
    { value: "limit", label: "Calcular Limite (x→0)" },
    { value: "taylor", label: "Série de Taylor (O=5)" },
    { value: "partial_derivative", label: "Derivada Parcial" },
    { value: "integral_trapezio", label: "Integral (Trapézio)" },
    { value: "integral_simpson", label: "Integral (Simpson 1/3)" },
  ];

  return (
    <div className="flex flex-col gap-[var(--spacing-lg)] w-full max-w-5xl mx-auto tema-omnitrix">
      <SectionHeader title="Cálculo Diferencial e Integral" subtitle="Derivadas, integrais e limites" />

      <form noValidate onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row w-full gap-[var(--spacing-md)]">
            <div className="flex-1">
              <Select label="Tarefa" value={task} onChange={e => setTask(e.target.value as SymbolicTask)} options={taskOptions} />
            </div>
            <div className="w-full md:w-32">
              <Input label="Var" value={variable} onChange={e => setVariable(e.target.value)} />
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="relative mb-[var(--spacing-md)]">
            <textarea
              className="w-full bg-[var(--color-bg)] border border-[var(--color-border-strong)] rounded-[var(--radius-md)] p-[var(--spacing-md)] resize-none outline-none font-mono-data text-[var(--font-size-h2)] text-[var(--color-primary)] placeholder-[var(--color-text-muted)] min-h-[120px] focus:border-[var(--color-primary)] focus:shadow-[inset_0_2px_4px_rgba(0,0,0,0.2),_0_0_0_1px_var(--color-primary)] transition-all"
              value={expr}
              onChange={(e) => setExpr(e.target.value)}
              placeholder="Digite a expressão..."
              spellCheck={false}
              aria-label="Expressão"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  e.currentTarget.form?.requestSubmit();
                }
              }}
            />
          </div>

          {(task === "integral_trapezio" || task === "integral_simpson") && (
            <div className="grid grid-cols-3 gap-[var(--spacing-md)] mb-[var(--spacing-md)]">
              <Input label="L. Inf." value={lowerLimit} onChange={e => setLowerLimit(e.target.value)} />
              <Input label="L. Sup." value={upperLimit} onChange={e => setUpperLimit(e.target.value)} />
              <Input label="N" value={subintervals} onChange={e => setSubintervals(e.target.value)} />
            </div>
          )}

          {erro && <p role="alert" className="text-[var(--color-danger)] mb-2">{erro}</p>}

          <SymbolicKeyboard onInsert={handleInsert} onBackspace={handleBackspace} />
        </CardContent>

        <CardFooter className="justify-end bg-[var(--color-surface-elevated)]/30">
          <Button type="button" variant="secondary" onClick={() => { setExpr(""); limpar(); }}>Limpar</Button>
          <Button type="submit" variant="primary" disabled={carregando}>{carregando ? "Computando..." : "Computar"}</Button>
        </CardFooter>
      </Card>
      </form>

      <Demora demorando={demorando} />
      {resultado && <EngineResultView result={resultado} />}
    </div>
  );
}