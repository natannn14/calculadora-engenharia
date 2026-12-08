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

  function handleInsert(text: string) { setExpr((prev) => prev + text); }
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
    <div className="flex flex-col gap-4">
      <SectionHeader title="Cálculo" subtitle="Derivadas, integrais, limites e simplificação de expressões." />

      <form noValidate onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row w-full gap-4">
            <div className="flex-1">
              <Select label="Tarefa" value={task} onChange={e => setTask(e.target.value as SymbolicTask)} options={taskOptions} />
            </div>
            <div className="w-full md:w-32">
              <Input label="Variável" value={variable} onChange={e => setVariable(e.target.value)} />
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="caixa mb-4">
            <textarea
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
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
              <Input label="Limite inferior" value={lowerLimit} onChange={e => setLowerLimit(e.target.value)} />
              <Input label="Limite superior" value={upperLimit} onChange={e => setUpperLimit(e.target.value)} />
              <Input label="Subintervalos" value={subintervals} onChange={e => setSubintervals(e.target.value)} />
            </div>
          )}

          {erro && <p role="alert" className="erro-campo mb-2">{erro}</p>}

          <SymbolicKeyboard onInsert={handleInsert} onBackspace={handleBackspace} onTask={setTask} />
        </CardContent>

        <CardFooter>
          <Button type="button" variant="secondary" onClick={() => { setExpr(""); limpar(); }}>Limpar</Button>
          <Button type="submit" variant="primary" disabled={carregando}>{carregando ? "Calculando..." : "Calcular"}</Button>
        </CardFooter>
      </Card>
      </form>

      <Demora demorando={demorando} />
      {resultado && <EngineResultView result={resultado} />}
    </div>
  );
}