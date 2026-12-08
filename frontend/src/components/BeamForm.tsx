import React, { useState } from "react";
import type { BeamRequest } from "../beamTypes";
import type { EngineResult } from "../core/types/engine";
import { EngineResultView } from "./engine/EngineResultView";
import { BeamSchematic } from "./BeamSchematic";
import { Card, CardContent, CardHeader, CardFooter, Button, Input, SectionHeader } from "./ui";

export function BeamForm() {
  const [span, setSpan] = useState(6);
  const [load, setLoad] = useState(10);
  const [loading, setLoading] = useState(false);
  const [engineResult, setEngineResult] = useState<EngineResult | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setEngineResult(null);

    const payload: BeamRequest = {
      span: { value: span, unit: "m" },
      load: { value: load, unit: "kN/m" },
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
          <BeamSchematic span={span} load={load} />
        </CardContent>
        <CardContent className="flex flex-col sm:flex-row gap-[var(--spacing-md)] pt-[var(--spacing-md)] border-t border-[var(--color-border)]/30">
          <Input label="Comprimento L (m)" type="number" step="0.01" min="0.01" value={span} onChange={(e) => setSpan(parseFloat(e.target.value) || 0)} />
          <Input label="Carga w (kN/m)" type="number" step="0.01" min="0.01" value={load} onChange={(e) => setLoad(parseFloat(e.target.value) || 0)} />
        </CardContent>
        <CardFooter className="justify-end bg-[var(--color-surface-elevated)]/30">
          <Button variant="primary" onClick={handleSubmit} disabled={loading}>{loading ? "Calculando..." : "Calcular Viga"}</Button>
        </CardFooter>
      </Card>

      {engineResult && <EngineResultView result={engineResult} />}
    </div>
  );
}
