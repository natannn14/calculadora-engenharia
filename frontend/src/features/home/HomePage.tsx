import { Link } from 'react-router-dom';
import { BeamSchematic } from '../../components/BeamSchematic';

const REPOSITORIO = 'https://github.com/natannn14/calculadora-engenharia';

const OUTRAS = [
  { to: "/matematica/basico",      icon: "calculate",     label: "Básica",      texto: "Operações, potência, raiz e porcentagem" },
  { to: "/matematica/cientifico",  icon: "science",       label: "Científica",  texto: "Trigonometria e logaritmos" },
  { to: "/matematica/algebra",     icon: "superscript",   label: "Álgebra",     texto: "Equações, sistemas, MDC e MMC" },
  { to: "/matematica/calculo",     icon: "functions",     label: "Cálculo",     texto: "Derivadas, integrais e limites" },
  { to: "/matematica/matrizes",    icon: "grid_4x4",      label: "Matrizes",    texto: "Determinante, inversa e sistemas" },
  { to: "/matematica/complexos",   icon: "all_inclusive", label: "Complexos",   texto: "Operações e forma polar" },
  { to: "/matematica/estatistica", icon: "bar_chart",     label: "Estatística", texto: "Média, desvio, distribuições e regressão" },
  { to: "/biblioteca",             icon: "menu_book",     label: "Biblioteca",  texto: "Fórmulas com variáveis e hipóteses" },
];

const BOTAO =
  "inline-flex items-center justify-center min-h-[48px] px-6 rounded-[var(--radius-md)] font-label-caps font-bold " +
  "transition-[transform,background-color,border-color] duration-150 ease-out active:scale-[0.97] " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]";

export function HomePage() {
  return (
    <div className="flex flex-col gap-10 w-full max-w-5xl mx-auto py-2">
      <section className="grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div className="flex flex-col gap-4">
          <h1 className="font-display text-[clamp(30px,5vw,44px)] text-[var(--color-text-primary)] leading-[1.1] tracking-tight">
            Calcule uma viga e confira cada passo
          </h1>
          <p className="text-[var(--color-text-secondary)] max-w-xl leading-relaxed">
            Informe o comprimento e a carga de uma viga apoiada nas duas pontas. O CalculaEng mostra quanto cada
            apoio sustenta, o esforço máximo e as contas.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/engenharia/vigas"
              className={`${BOTAO} bg-[var(--color-primary-dark)] text-[var(--color-text-primary)] border border-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-black`}
            >
              Calcular uma viga
            </Link>
            <a
              href={REPOSITORIO}
              className={`${BOTAO} text-[var(--color-text-secondary)] border border-[var(--color-border-strong)] hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-text-primary)]`}
            >
              Ver código
            </a>
          </div>
        </div>
        <figure className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-4">
          <BeamSchematic span={6} load={10} />
          <figcaption className="text-center text-[var(--font-size-small)] text-[var(--color-text-muted)] mt-2">
            Exemplo: viga de 6 m com 10 kN/m
          </figcaption>
        </figure>
      </section>

      <section>
        <h2 className="font-display font-semibold text-[var(--font-size-h3)] text-[var(--color-text-primary)] mb-3">
          Outras calculadoras
        </h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {OUTRAS.map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                className="flex items-center gap-3 h-full px-4 py-3 rounded-lg border border-[var(--color-border)] transition-colors hover:bg-[var(--color-surface-elevated)] hover:border-[var(--color-text-muted)]"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[20px] text-[var(--color-primary)]">{item.icon}</span>
                <span>
                  <span className="block font-label-caps text-[var(--color-text-primary)]">{item.label}</span>
                  <span className="block text-[var(--font-size-small)] text-[var(--color-text-muted)]">{item.texto}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
