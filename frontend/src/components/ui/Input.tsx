import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  /** Unidade mostrada dentro do campo, como "m" ou "kN/m". */
  unit?: string;
}

export function Input({ label, error, unit, className = '', ...props }: InputProps) {
  const gerado = React.useId();
  const id = props.id ?? gerado;
  const descricoes = [unit && `${id}-unidade`, error && `${id}-erro`].filter(Boolean).join(' ');

  return (
    <div className="campo">
      <label htmlFor={id}>{label}</label>
      <div className={`caixa ${error ? 'invalida' : ''}`}>
        <input
          aria-invalid={error ? true : undefined}
          aria-describedby={descricoes || undefined}
          className={className}
          {...props}
          id={id}
        />
        {unit && <span id={`${id}-unidade`} className="unidade">{unit}</span>}
      </div>
      {error && <span id={`${id}-erro`} className="erro-campo">{error}</span>}
    </div>
  );
}
