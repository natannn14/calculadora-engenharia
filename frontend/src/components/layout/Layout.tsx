import { Link, NavLink, useLocation } from 'react-router-dom';
import { CALCULADORAS } from '../../calculadoras';
import { REPOSITORIO } from '../../repositorio';

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const emCalculadora = pathname.startsWith('/matematica/');

  return (
    <>
      <a href="#conteudo" className="pular">Ir para o conteúdo</a>
      <header className="topo">
        <Link to="/" className="marca">CalculaEng</Link>
        <nav aria-label="Principal" className="menu">
          <NavLink to="/engenharia/vigas">Viga</NavLink>
          <Link to="/calculadoras" aria-current={emCalculadora || pathname === '/calculadoras' ? 'page' : undefined}>Calculadoras</Link>
          <NavLink to="/biblioteca">Fórmulas</NavLink>
          <a href={REPOSITORIO}>Código</a>
        </nav>
      </header>
      <main id="conteudo" className="conteudo">
        {emCalculadora ? (
          <div className="estreito flex flex-col gap-4">
            <nav aria-label="Calculadoras" className="menu border-b border-[var(--borda)]">
              {CALCULADORAS.map((c) => <NavLink key={c.to} to={c.to}>{c.label}</NavLink>)}
            </nav>
            {children}
          </div>
        ) : children}
      </main>
    </>
  );
}
