import { useState } from "react";
import { EngineResultView } from "./engine/EngineResultView";
import { Demora } from "./Demora";
import { useCalculo } from "../api";
import { lerNumero } from "../numero";
import { Card, CardContent, CardHeader, CardFooter, Button, Input, Select, SectionHeader } from "./ui";

type BasicoTask = "somar" | "subtrair" | "multiplicar" | "dividir" | "potencia" | "raizQuadrada" | "fatorial" | "porcentagem";

export function BasicoForm() {
  const [task, setTask] = useState<BasicoTask>("somar");
  const [valA, setValA] = useState("0");
  const [valB, setValB] = useState("0");
  const { resultado, carregando, demorando, calcular, limpar } = useCalculo();
  const [erros, setErros] = useState<{ a?: string; b?: string }>({});

  const taskOptions = [
    { value: "somar", label: "Soma (+)" },
    { value: "subtrair", label: "Subtração (-)" },
    { value: "multiplicar", label: "Multiplicação (*)" },
    { value: "dividir", label: "Divisão (/)" },
    { value: "potencia", label: "Potência (^)" },
    { value: "raizQuadrada", label: "Raiz Quadrada" },
    { value: "fatorial", label: "Fatorial (!)" },
    { value: "porcentagem", label: "Porcentagem (%)" }
  ];

  const isUnary = task === "fatorial" || task === "raizQuadrada";

  function handleSubmit() {
    limpar();
    const a = lerNumero(valA);
    const b = isUnary ? 0 : lerNumero(valB);
    setErros({ a: a === null ? "Preencha com um número." : undefined, b: b === null ? "Preencha com um número." : undefined });
    if (a === null || b === null) return;
    calcular("/api/basico/calcular", { operacao: task, a, b });
  }

  return (
    <div className="flex flex-col gap-[var(--spacing-lg)] w-full max-w-4xl mx-auto tema-omnitrix">
      <SectionHeader title="Matemática Básica" subtitle="Módulo: Aritmética" />

      <form noValidate onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
      <Card>
        <CardHeader>
          <Select 
            label="Operação" 
            value={task} 
            onChange={e => setTask(e.target.value as BasicoTask)} 
            options={taskOptions}
          />
        </CardHeader>
        
        <CardContent className="flex flex-col gap-[var(--spacing-md)]">
          <Input 
            label="Valor A" 
            inputMode="text"
            error={erros.a}
            value={valA} 
            onChange={e => setValA(e.target.value)} 
          />
          {!isUnary && (
            <Input 
              label="Valor B" 
              inputMode="text"
              error={erros.b}
              value={valB} 
              onChange={e => setValB(e.target.value)} 
            />
          )}
        </CardContent>
        
        <CardFooter className="justify-end bg-[var(--color-surface-elevated)]/30">
          <Button type="button" variant="secondary" onClick={() => { setValA("0"); setValB("0"); limpar(); }}>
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
