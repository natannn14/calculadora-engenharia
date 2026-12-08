import { useState } from "react";
import type { BeamRequest } from "../beamTypes";
import { EngineResultView } from "./engine/EngineResultView";
import { Demora } from "./Demora";
import { useCalculo } from "../api";
import { BeamSchematic } from "./BeamSchematic";
import { lerNumero } from "../numero";
import { Card, CardContent, CardHeader, CardFooter, Button, Input, SectionHeader } from "./ui";

function erroDeMedida(valor: number | null) {
  if (valor === null) return "Preencha com um número.";
  if (valor <= 0) return "Use um número maior que zero.";
}

export function BeamForm() {
  const [span, setSpan] = useState("6");
  const [load, setLoad] = useState("10");
  const [erros, setErros] = useState<{ span?: string; load?: string }>({});
  const { resultado, carregando, demorando, calcular, limpar } = useCalculo();

  function handleSubmit() {
    limpar();
    const vao = lerNumero(span);
    const carga = lerNumero(load);
    const novosErros = { span: erroDeMedida(vao), load: erroDeMedida(carga) };
    setErros(novosErros);
    if (vao === null || carga === null || novosErros.span || novosErros.load) return;

    const payload: BeamRequest = {
      span: { value: vao, unit: "m" },
      load: { value: carga, unit: "kN/m" },
    };
    calcular("/api/templates/beam", payload);
  }

  return (
    <div className="flex flex-col gap-[var(--spacing-lg)] w-full max-w-5xl mx-auto">
      <SectionHeader title="Engenharia Estrutural" subtitle="Viga Bi-apoiada (w)" />

      <form noValidate onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
      <Card>
        <CardHeader>
          <h3 className="font-mono-code text-[var(--color-text-secondary)] text-[var(--font-size-small)] uppercase tracking-widest">Esquemático</h3>
        </CardHeader>
        <CardContent className="bg-[var(--color-surface-elevated)]/50">
          <BeamSchematic span={lerNumero(span) ?? 0} load={lerNumero(load) ?? 0} />
        </CardContent>
        <CardContent className="flex flex-col sm:flex-row gap-[var(--spacing-md)] pt-[var(--spacing-md)] border-t border-[var(--color-border)]/30">
          <Input label="Comprimento L (m)" inputMode="decimal" value={span} error={erros.span} onChange={(e) => setSpan(e.target.value)} />
          <Input label="Carga w (kN/m)" inputMode="decimal" value={load} error={erros.load} onChange={(e) => setLoad(e.target.value)} />
        </CardContent>
        <CardFooter className="justify-end bg-[var(--color-surface-elevated)]/30">
          <Button type="submit" variant="primary" disabled={carregando}>{carregando ? "Calculando..." : "Calcular Viga"}</Button>
        </CardFooter>
      </Card>
      </form>

      <Demora demorando={demorando} />
      {resultado && <EngineResultView result={resultado} />}
    </div>
  );
}
