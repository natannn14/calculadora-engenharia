import { useState } from "react";
import type { BeamRequest } from "../beamTypes";
import type { EngineVariable } from "../core/types/engine";
import { EngineResultView, Passos } from "./engine/EngineResultView";
import { Demora } from "./Demora";
import { useCalculo } from "../api";
import { lerNumero } from "../numero";
import { Button, Input } from "./ui";
import { DiagramaViga } from "./viga/DiagramaViga";
import { numeroBr, type PontosDaViga } from "./viga/pontos";

const NOMES: Record<string, string> = {
  RA: "Força no apoio A",
  RB: "Força no apoio B",
  Vmax: "Cortante máximo",
  Mmax: "Momento máximo",
};

const HIPOTESES = ["Viga bi-apoiada ideal", "Material linear elástico", "Carga uniformemente distribuída"];

function erroDeMedida(valor: number | null) {
  if (valor === null) return "Preencha com um número.";
  if (valor <= 0) return "Use um número maior que zero.";
}

const rotuloDe = (texto: string) => {
  const valor = lerNumero(texto);
  return valor !== null && valor > 0 ? numeroBr(valor) : "?";
};

const valorDe = (v: EngineVariable) => (typeof v.value === "number" ? numeroBr(v.value) : v.value);

export function BeamForm() {
  const [span, setSpan] = useState("6");
  const [load, setLoad] = useState("10");
  const [erros, setErros] = useState<{ span?: string; load?: string }>({});
  const { resultado, carregando, demorando, calcular, limpar } = useCalculo();

  const falhou = resultado?.warnings?.some((w) => w.severity === "ERROR");
  const calculado = resultado && !falhou ? resultado : null;
  const pontos = calculado?.graphs?.find((g) => g.type === "BEAM_DIAGRAM")?.data as PontosDaViga | undefined;

  /** Mudou o dado: o resultado antigo deixa de valer. */
  const alterar = (definir: (texto: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    definir(e.target.value);
    limpar();
  };

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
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
    <div className="flex flex-col gap-6">
      <h1 className="mt-2 text-[clamp(26px,3.5vw,36px)]">Viga apoiada nas duas pontas</h1>

      <div className="folha">
        <div className="prancha">
          <div className="lado flex flex-col gap-4">
            <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Input label="Comprimento da viga" unit="m" inputMode="decimal" value={span} error={erros.span} onChange={alterar(setSpan)} />
              <Input label="Carga distribuída" unit="kN/m" inputMode="decimal" value={load} error={erros.load} onChange={alterar(setLoad)} />
              <Button type="submit" disabled={carregando}>{carregando ? "Calculando..." : "Calcular viga"}</Button>
            </form>
            <Demora demorando={demorando} />
            <div aria-live="polite">
              {calculado?.intermediateResults ? (
                <table className="tabela">
                  <caption className="sr-only">Resultados da viga</caption>
                  <tbody>
                    {calculado.intermediateResults.map((v) => (
                      <tr key={v.symbol}>
                        <th scope="row">{NOMES[v.symbol] ?? v.name}</th>
                        <td>{valorDe(v)} {v.unit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="intro">Calcule para ver as forças nos apoios e os diagramas de cortante e momento.</p>
              )}
            </div>
          </div>
          <div className="desenho">
            <DiagramaViga vao={rotuloDe(span)} carga={rotuloDe(load)} pontos={pontos} />
          </div>
        </div>
        <div className="carimbo">
          <div><b>Hipóteses</b>{(calculado?.assumptions ?? HIPOTESES).join(". ")}.</div>
          <div><b>Convenção</b>Momento desenhado do lado tracionado.</div>
          <div><b>Peso próprio</b>Só entra se for somado à carga.</div>
        </div>
      </div>

      {resultado && falhou && <EngineResultView result={resultado} />}
      <Passos titulo="Memória de cálculo" passos={calculado?.calculationSteps} />
    </div>
  );
}
