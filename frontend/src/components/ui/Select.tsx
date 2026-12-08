import React from 'react';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: { value: string; label: string }[];
}

export function Select({ label, options, ...props }: SelectProps) {
  const gerado = React.useId();
  const id = props.id ?? gerado;

  return (
    <div className="campo">
      <label htmlFor={id}>{label}</label>
      <div className="caixa">
        <select {...props} id={id}>
          {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
      </div>
    </div>
  );
}
