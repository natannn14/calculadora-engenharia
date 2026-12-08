import React from 'react';
import { AlertTriangle, Info, XCircle } from 'lucide-react';
import type { EngineResult, EngineWarning, EngineStep } from '../../core/types/engine';

const WarningCard: React.FC<{ warning: EngineWarning }> = ({ warning }) => {
  const isError = warning.severity === 'ERROR';
  const Icon = isError ? XCircle : warning.severity === 'WARNING' ? AlertTriangle : Info;
  const titulo = isError ? 'Não foi possível calcular' : warning.severity === 'WARNING' ? 'Atenção' : 'Informação';

  return (
    <div role={isError ? 'alert' : undefined} className={`aviso ${isError ? 'erro' : ''}`}>
      <Icon aria-hidden="true" className="w-6 h-6 shrink-0" />
      <div className="min-w-0">
        <h2>{titulo}</h2>
        <p>{warning.message}</p>
      </div>
    </div>
  );
};

export const Passos: React.FC<{ titulo: string; passos?: EngineStep[] }> = ({ titulo, passos }) => {
  if (!passos?.length) return null;

  return (
    <section>
      <h2 className="mb-3">{titulo}</h2>
      <ol className="passos">
        {passos.map((passo) => (
          <li key={passo.index}>
            {passo.description}
            {passo.formula && <span className="block">{passo.formula}</span>}
            {passo.intermediateValue && <span className="block">Resultado parcial: <b>{passo.intermediateValue}</b></span>}
          </li>
        ))}
      </ol>
    </section>
  );
};

export const EngineResultView: React.FC<{ result: EngineResult }> = ({ result }) => {
  const errors = result.warnings?.filter(w => w.severity === 'ERROR') ?? [];
  if (errors.length > 0) {
    return <>{errors.map((error, i) => <WarningCard key={i} warning={error} />)}</>;
  }

  return (
    <div className="flex flex-col gap-6">
      {result.warnings?.map((warning, i) => <WarningCard key={i} warning={warning} />)}

      <section className="folha folha-corpo">
        <h2 className="mb-1">Resultado</h2>
        <p className="resposta">{result.result}{result.resultUnit && ` ${result.resultUnit}`}</p>
        {!!result.intermediateResults?.length && (
          <table className="tabela mt-4">
            <tbody>
              {result.intermediateResults.map((ir, i) => (
                <tr key={i}>
                  <th scope="row">{ir.name || ir.symbol}</th>
                  <td>{ir.value}{ir.unit && ` ${ir.unit}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <Passos titulo="Passo a passo" passos={result.calculationSteps} />

      {!!result.assumptions?.length && (
        <section>
          <h2 className="mb-2">Hipóteses</h2>
          <ul className="list-disc pl-6">{result.assumptions.map((a, i) => <li key={i}>{a}</li>)}</ul>
        </section>
      )}
      {!!result.references?.length && (
        <section>
          <h2 className="mb-2">Referências</h2>
          <ul className="list-disc pl-6">{result.references.map((r, i) => <li key={i}>{r}</li>)}</ul>
        </section>
      )}
    </div>
  );
};
