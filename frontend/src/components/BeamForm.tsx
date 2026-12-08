import React, { useState } from "react";
import type { BeamRequest } from "../beamTypes";
import type { EngineResult } from "../core/types/engine";
import { EngineResultView } from "./engine/EngineResultView";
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
  const [loading, setLoading] = useState(false);
  const [engineResult, setEngineResult] = useState<EngineResult | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setEngineResult(null);

    const vao = lerNumero(span);
    const carga = lerNumero(load);
    const novosErros = { span: erroDeMedida(vao), load: erroDeMedida(carga) };
    setErros(novosErros);
    if (vao === null || carga === null || novosErros.span || novosErros.load) return;
    setLoading(true);

    const payload: BeamRequest = {
      span: { value: vao, unit: "m" },
      load: { value: carga, unit: "kN/m" },
    };

    try {
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8080";
      const res = await fetch(`${apiUrl}/api/templates/beam`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });

      const data = await res.json();
      
      if (!res.ok) {
        if (data.warnings) {
           setEngineResult(data);
        } else {
           // Fallback to error structure just in case backend fails unexpectedly
           setEngineResult({
             result: "Erro",
             warnings: [{ code: "HTTP_ERROR", message: data.error || `Erro HTTP: ${res.status}`, severity: "ERROR" }]
           });
        }
      } else {
        setEngineResult(data);
      }
    } catch (err: any) {
       setEngineResult({
         result: "Erro",
         warnings: [{ code: "NETWORK_ERROR", message: err.message || "Erro ao comunicar com o backend", severity: "ERROR" }]
       });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-[var(--spacing-lg)] w-full max-w-5xl mx-auto">
      <SectionHeader title="Engenharia Estrutural" subtitle="Viga Bi-apoiada (w)" />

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
          <Button variant="primary" onClick={handleSubmit} disabled={loading}>{loading ? "Calculando..." : "Calcular Viga"}</Button>
        </CardFooter>
      </Card>

      {engineResult && <EngineResultView result={engineResult} />}
    </div>
  );
}
