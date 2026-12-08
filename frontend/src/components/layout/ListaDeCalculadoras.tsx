import { Link } from 'react-router-dom';
import { CALCULADORAS } from '../../calculadoras';

const ITENS = [...CALCULADORAS, { to: '/biblioteca', label: 'Fórmulas', texto: 'Variáveis, hipóteses e erros comuns' }];

export function ListaDeCalculadoras() {
  return (
    <ul className="lista">
      {ITENS.map((item) => (
        <li key={item.to}>
          <Link to={item.to}><b>{item.label}</b><span>{item.texto}</span></Link>
        </li>
      ))}
    </ul>
  );
}
