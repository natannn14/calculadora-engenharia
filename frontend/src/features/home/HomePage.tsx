import { Link } from 'react-router-dom';
import { ListaDeCalculadoras } from '../../components/layout';
import { DiagramaViga } from '../../components/viga/DiagramaViga';
import { pontosDaViga } from '../../components/viga/pontos';
import { REPOSITORIO } from '../../repositorio';

export function HomePage() {
  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-6">
        <section className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 pt-5">
          <h1 className="flex-[1_1_540px] max-w-[18ch]">Calcule uma viga e confira cada passo</h1>
          <div className="flex-[1_1_340px]">
            <p className="intro mb-4">
              Informe o comprimento e a carga de uma viga apoiada nas duas pontas. O CalculaEng mostra quanto cada
              apoio sustenta, o esforço máximo e as contas.
            </p>
            <div className="acoes flex flex-wrap gap-3">
              <Link to="/engenharia/vigas" className="botao">Calcular uma viga</Link>
              <a href={REPOSITORIO} className="botao secundario">Ver código</a>
            </div>
          </div>
        </section>

        <figure className="folha">
          <div className="px-2 py-4">
            <DiagramaViga vao="6" carga="10" pontos={pontosDaViga(6, 10)} />
          </div>
          <figcaption className="carimbo">
            <div><b>Exemplo</b>Viga de 6 m com 10 kN/m</div>
            <div><b>Apoios</b>30 kN cada</div>
            <div><b>Momento máximo</b>45 kN·m</div>
          </figcaption>
        </figure>
      </div>

      <section>
        <h2 className="mb-2">Outras calculadoras</h2>
        <ListaDeCalculadoras />
      </section>
    </div>
  );
}
