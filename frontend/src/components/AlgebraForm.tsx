import { useState } from "react";
import type { SymbolicRequest } from "../types";
import { SymbolicKeyboard } from "./SymbolicKeyboard";
import { Card, CardContent, CardHeader, CardFooter, Button, Input, Select, SectionHeader } from "./ui";
import { EngineResultView } from "./engine/EngineResultView";
import { Demora } from "./Demora";
import { useCalculo } from "../api";

type AlgebraTask = "solve" | "solve_system" | "mdc" | "mmc" | "fraction_to_decimal" | "decimal_to_fraction";

export function AlgebraForm() {
  const [task, setTask] = useState<AlgebraTask>("solve");
  const [expr, setExpr] = useState("x^2 + 4");
  const [variable, setVariable] = useState("x");
  const { resultado, carregando, demorando, calcular, limpar } = useCalculo();
  const [erro, setErro] = useState("");

  const taskOptions = [
    { value: "solve", label: "Resolver Equação" },
    { value: "solve_system", label: "Resolver Sistema Linear" },
    { value: "mdc", label: "Máximo Divisor Comum (MDC)" },
    { value: "mmc", label: "Mínimo Múltiplo Comum (MMC)" },
    { value: "fraction_to_decimal", label: "Fração para Decimal" },
    { value: "decimal_to_fraction", label: "Decimal para Fração" },
  ];

  function handleInsert(text: string) {
    setExpr((prev) => prev + text);
  }

  function handleBackspace() {
    setExpr((prev) => prev.slice(0, -1));
  }

  function handleSubmit() {
    if (!expr.trim()) { setErro("Digite uma expressão."); return; }
    setErro("");
    const payload: SymbolicRequest = { task, expr, variable, lang: "pt-BR" };
    calcular("/api/symbolic", payload);
  }

  return (
    <div className="flex flex-col gap-4">
      <SectionHeader title="Álgebra" subtitle="Resolva equações e sistemas, calcule MDC e MMC e converta frações." />

      <form noValidate onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row w-full gap-4">
            <div className="flex-1">
              <Select 
                label="Tarefa" 
                value={task} 
                onChange={e => setTask(e.target.value as AlgebraTask)} 
                options={taskOptions}
              />
            </div>
            <div className="w-full sm:w-32">
              <Input 
                label="Variável(is)" 
                value={variable} 
                onChange={e => setVariable(e.target.value)} 
                placeholder={task === "solve_system" ? "{x,y}" : "x"}
              />
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="caixa">
            <textarea
              value={expr}
              onChange={(e) => setExpr(e.target.value)}
              placeholder={
                task === "solve_system" ? "{x+y==10, x-y==2}" :
                task === "mdc" ? "48, 18" :
                "f(x) = ..."
              }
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
          
          {erro && <p role="alert" className="erro-campo mt-2">{erro}</p>}

          <div className="mt-4">
            <SymbolicKeyboard onInsert={handleInsert} onBackspace={handleBackspace} />
          </div>
        </CardContent>
        
        <CardFooter>
          <Button type="button" variant="secondary" onClick={() => { setExpr(""); limpar(); }}>
            Limpar
          </Button>
          <Button type="submit" variant="primary" disabled={carregando}>
            {carregando ? "Calculando..." : "Calcular"}
          </Button>
        </CardFooter>
      </Card>
      </form>

      <Demora demorando={demorando} />
      {resultado && <EngineResultView result={resultado} />}
    </div>
  );
}
