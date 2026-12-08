export function Demora({ demorando }: { demorando: boolean }) {
  return (
    <p role="status" className="intro">
      {demorando && 'Ainda calculando. Se o servidor estava parado, a primeira resposta pode levar até um minuto.'}
    </p>
  );
}
