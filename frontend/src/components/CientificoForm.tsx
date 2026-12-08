import { useState } from "react";
import { EngineResultView } from "./engine/EngineResultView";
import { Demora } from "./Demora";
import { useCalculo } from "../api";
import { lerNumero } from "../numero";
import { Card, CardContent, CardHeader, CardFooter, Button, Input, Select, SectionHeader } from "./ui";

type CientificoTask = "log" | "ln" | "seno" | "cosseno" | "tangente" | "arcoSeno" | "arcoCosseno" | "arcoTangente" | "senoHiperbolico" | "cossenoHiperbolico" | "tangenteHiperbolico" | "exponencial" | "logBase" | "pi" | "e" | "phi";

export function CientificoForm() {
  const [task, setTask] = useState<CientificoTask>("seno");
  const [val, setVal] = useState("0");
  const [base, setBase] = useState("10"); // Apenas para logBase
  const [isGraus, setIsGraus] = useState(true);
  const { resultado, carregando, demorando, calcular, limpar } = useCalculo();
  const [erros, setErros] = useState<{ a?: string; base?: string }>({});

  const taskOptions = [
    { value: "seno", label: "Seno (sen)" },
    { value: "cosseno", label: "Cosseno (cos)" },
    { value: "tangente", label: "Tangente (tan)" },
    { value: "arcoSeno", label: "Arco Seno (arcsen)" },
    { value: "arcoCosseno", label: "Arco Cosseno (arccos)" },
    { value: "arcoTangente", label: "Arco Tangente (arctan)" },
    { value: "senoHiperbolico", label: "Seno Hiperbólico (sinh)" },
    { value: "cossenoHiperbolico", label: "Cosseno Hiperbólico (cosh)" },
    { value: "tangenteHiperbolico", label: "Tangente Hiperbólica (tanh)" },
    { value: "log10", label: "Logaritmo (log10)" },
    { value: "ln", label: "Logaritmo Natural (ln)" },
    { value: "logBase", label: "Logaritmo em Base Específica" },
    { value: "exponencial", label: "Exponencial (e^x)" },
    { value: "pi", label: "Constante π" },
    { value: "e", label: "Constante e" },
    { value: "phi", label: "Proporção Áurea (φ)" }
  ];

  const needsBase = task === "logBase";
  const isConstant = task === "pi" || task === "e" || task === "phi";
  const recebeAngulo = ["seno", "cosseno", "tangente"].includes(task);
  const needsAngleToggle = ["seno", "cosseno", "tangente", "arcoSeno", "arcoCosseno", "arcoTangente"].includes(task);

  function handleSubmit() {
    limpar();
    const a = isConstant ? 0 : lerNumero(val);
    const valorBase = needsBase ? lerNumero(base) : 10;
    setErros({ a: a === null ? "Preencha com um número." : undefined, base: valorBase === null ? "Preencha com um número." : undefined });
    if (a === null || valorBase === null) return;
    calcular("/api/cientifico/calcular", { operacao: task, a, isGraus, ...(needsBase && { base: valorBase }) });
  }

  return (
    <div className="flex flex-col gap-[var(--spacing-lg)] w-full max-w-4xl mx-auto tema-omnitrix">
      <SectionHeader title="Calculadora Científica" subtitle="Módulo: Funções Transcendentes" />

      <form noValidate onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
      <Card>
        <CardHeader>
          <Select 
            label="Função" 
            value={task} 
            onChange={e => setTask(e.target.value as CientificoTask)} 
            options={taskOptions}
          />
        </CardHeader>
        
        <CardContent className="flex flex-col gap-[var(--spacing-md)]">
          {!isConstant && (
            <Input 
              label={recebeAngulo ? "Ângulo" : "Valor"}
              inputMode="text"
              error={erros.a}
              value={val} 
              onChange={e => setVal(e.target.value)} 
            />
          )}

          {needsAngleToggle && (
            <fieldset className="flex items-center gap-4 mt-2">
              <legend className="mb-1 text-[var(--color-text-secondary)]">
                {recebeAngulo ? "Unidade do ângulo" : "Unidade do resultado"}
              </legend>
              {[["Graus", true], ["Radianos", false]].map(([rotulo, graus]) => (
                <label key={String(rotulo)} className="flex items-center gap-2 min-h-[44px] cursor-pointer">
                  <input type="radio" name="unidade" checked={isGraus === graus} onChange={() => setIsGraus(Boolean(graus))} />
                  {rotulo}
                </label>
              ))}
            </fieldset>
          )}

          {needsBase && (
            <Input 
              label="Base do Logaritmo"
              inputMode="decimal"
              error={erros.base}
              value={base} 
              onChange={e => setBase(e.target.value)} 
            />
          )}
        </CardContent>
        
        <CardFooter className="justify-end bg-[var(--color-surface-elevated)]/30">
          <Button type="button" variant="secondary" onClick={() => { setVal("0"); setBase("10"); limpar(); }}>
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
