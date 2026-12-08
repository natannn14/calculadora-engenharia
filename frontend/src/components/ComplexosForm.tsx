import { useState } from "react";
import { EngineResultView } from "./engine/EngineResultView";
import { Demora } from "./Demora";
import { useCalculo } from "../api";
import { lerNumero } from "../numero";
import { Card, CardContent, CardHeader, CardFooter, Button, Input, Select, SectionHeader } from "./ui";

type ComplexosTask = "add" | "sub" | "mul" | "div" | "to_polar" | "to_rect";

export function ComplexosForm() {
  const [task, setTask] = useState<ComplexosTask>("add");
  const [real1, setReal1] = useState("");
  const [imag1, setImag1] = useState("");
  const [real2, setReal2] = useState("");
  const [imag2, setImag2] = useState("");
  const [modulo, setModulo] = useState("");
  const [argumento, setArgumento] = useState("");
  const { resultado, carregando, demorando, calcular, limpar } = useCalculo();
  const [erros, setErros] = useState<Record<string, string>>({});

  const taskOptions = [
    { value: "add", label: "Soma" },
    { value: "sub", label: "Subtração" },
    { value: "mul", label: "Multiplicação" },
    { value: "div", label: "Divisão" },
    { value: "to_polar", label: "Converter para Polar" },
    { value: "to_rect", label: "Converter para Retangular" },
  ];

  function handleSubmit() {
    limpar();
    const campos: Record<string, string> =
      task === "to_rect" ? { modulo, argumento }
      : task === "to_polar" ? { real1, imag1 }
      : { real1, imag1, real2, imag2 };

    const payload: Record<string, string | number> = { operacao: task };
    const novosErros: Record<string, string> = {};
    for (const [nome, texto] of Object.entries(campos)) {
      const valor = lerNumero(texto);
      if (valor === null) novosErros[nome] = "Preencha com um número.";
      else payload[nome] = valor;
    }
    setErros(novosErros);
    if (Object.keys(novosErros).length === 0) calcular("/api/complexos", payload);
  }

  return (
    <div className="flex flex-col gap-[var(--spacing-lg)] w-full max-w-4xl mx-auto tema-omnitrix">
      <SectionHeader title="Números Complexos" subtitle="Forma retangular e polar" />

      <form noValidate onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
      <Card>
        <CardHeader>
          <Select label="Operação" value={task} onChange={e => setTask(e.target.value as ComplexosTask)} options={taskOptions} />
        </CardHeader>
        
        <CardContent className="flex flex-col gap-[var(--spacing-md)]">
          {task === "to_rect" ? (
            <div className="grid grid-cols-2 gap-[var(--spacing-md)]">
              <Input label="Módulo (R)" inputMode="text" error={erros.modulo} value={modulo} onChange={e => setModulo(e.target.value)} />
              <Input label="Ângulo (°)" inputMode="text" error={erros.argumento} value={argumento} onChange={e => setArgumento(e.target.value)} />
            </div>
          ) : (
            <>
              <fieldset className="grid grid-cols-2 gap-[var(--spacing-md)] p-[var(--spacing-md)] border border-[var(--color-border)] rounded-[var(--radius-md)]">
                <legend className="px-1 text-[var(--color-text-secondary)]">Complexo 1</legend>
                <Input label="Real" inputMode="text" error={erros.real1} value={real1} onChange={e => setReal1(e.target.value)} />
                <Input label="Imaginário (i)" inputMode="text" error={erros.imag1} value={imag1} onChange={e => setImag1(e.target.value)} />
              </fieldset>
              {task !== "to_polar" && (
                <fieldset className="grid grid-cols-2 gap-[var(--spacing-md)] p-[var(--spacing-md)] border border-[var(--color-border)] rounded-[var(--radius-md)]">
                  <legend className="px-1 text-[var(--color-text-secondary)]">Complexo 2</legend>
                  <Input label="Real" inputMode="text" error={erros.real2} value={real2} onChange={e => setReal2(e.target.value)} />
                  <Input label="Imaginário (i)" inputMode="text" error={erros.imag2} value={imag2} onChange={e => setImag2(e.target.value)} />
                </fieldset>
              )}
            </>
          )}
        </CardContent>

        <CardFooter className="justify-end bg-[var(--color-surface-elevated)]/30">
          <Button type="submit" variant="primary" disabled={carregando}>{carregando ? "Computando..." : "Computar"}</Button>
        </CardFooter>
      </Card>
      </form>

      <Demora demorando={demorando} />
      {resultado && <EngineResultView result={resultado} />}
    </div>
  );
}