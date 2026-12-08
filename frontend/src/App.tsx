import { useEffect, lazy, Suspense } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import { Layout, ListaDeCalculadoras } from "./components/layout";
import "./index.css";

// Cada tela é um pedaço separado do build, carregado quando é aberta
const BasicoForm      = lazy(() => import("./components/BasicoForm").then(m => ({ default: m.BasicoForm })));
const CientificoForm  = lazy(() => import("./components/CientificoForm").then(m => ({ default: m.CientificoForm })));
const AlgebraForm     = lazy(() => import("./components/AlgebraForm").then(m => ({ default: m.AlgebraForm })));
const SymbolicForm    = lazy(() => import("./components/SymbolicForm").then(m => ({ default: m.SymbolicForm })));
const MatrizesForm    = lazy(() => import("./components/MatrizesForm").then(m => ({ default: m.MatrizesForm })));
const ComplexosForm   = lazy(() => import("./components/ComplexosForm").then(m => ({ default: m.ComplexosForm })));
const BeamForm        = lazy(() => import("./components/BeamForm").then(m => ({ default: m.BeamForm })));
const EstatisticaForm = lazy(() => import("./components/EstatisticaForm").then(m => ({ default: m.EstatisticaForm })));
const HomePage        = lazy(() => import("./features/home/HomePage").then(m => ({ default: m.HomePage })));
const BibliotecaPage  = lazy(() => import("./features/biblioteca/BibliotecaPage").then(m => ({ default: m.BibliotecaPage })));

const TITULOS: Record<string, string> = {
  "/matematica/basico":      "Calculadora básica",
  "/matematica/cientifico":  "Calculadora científica",
  "/matematica/algebra":     "Álgebra",
  "/matematica/calculo":     "Cálculo",
  "/matematica/matrizes":    "Matrizes e vetores",
  "/matematica/complexos":   "Números complexos",
  "/matematica/estatistica": "Estatística",
  "/engenharia/vigas":       "Cálculo de viga",
  "/calculadoras":           "Calculadoras",
  "/biblioteca":             "Fórmulas",
};

function Calculadoras() {
  return (
    <div className="estreito flex flex-col gap-4">
      <h1 className="mt-2 text-[clamp(26px,3.5vw,36px)]">Calculadoras</h1>
      <ListaDeCalculadoras />
    </div>
  );
}

function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    const titulo = TITULOS[pathname];
    document.title = titulo ? `${titulo} | CalculaEng` : "CalculaEng";
    window.scrollTo?.(0, 0);
  }, [pathname]);

  return (
    <Layout>
      <Suspense fallback={<p className="intro">Carregando...</p>}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/engenharia/vigas" element={<BeamForm />} />
          <Route path="/engenharia" element={<Navigate to="/engenharia/vigas" replace />} />
          <Route path="/calculadoras" element={<Calculadoras />} />
          <Route path="/matematica/basico"      element={<BasicoForm />} />
          <Route path="/matematica/cientifico"  element={<CientificoForm />} />
          <Route path="/matematica/algebra"     element={<AlgebraForm />} />
          <Route path="/matematica/calculo"     element={<SymbolicForm />} />
          <Route path="/matematica/matrizes"    element={<MatrizesForm />} />
          <Route path="/matematica/complexos"   element={<ComplexosForm />} />
          <Route path="/matematica/estatistica" element={<EstatisticaForm />} />
          <Route path="/matematica" element={<Navigate to="/calculadoras" replace />} />
          <Route path="/biblioteca" element={<BibliotecaPage />} />
          <Route path="/menu" element={<Navigate to="/calculadoras" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}

export default App;
