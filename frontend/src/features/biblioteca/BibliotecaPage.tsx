import { useState, useEffect } from 'react';
import { knowledgeRepo } from '../../repository';
import type { KnowledgeFormula } from '../../core/types/knowledge';
import { Input, Select } from '../../components/ui';
import { Equacao } from './formula';

function Lista({ titulo, itens }: { titulo: string; itens: string[] }) {
  if (itens.length === 0) return null;
  return (
    <div>
      <h3 className="mb-1">{titulo}</h3>
      <ul className="list-disc pl-6">{itens.map((item) => <li key={item}>{item}</li>)}</ul>
    </div>
  );
}

export function BibliotecaPage() {
  const [formulas, setFormulas] = useState<KnowledgeFormula[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  useEffect(() => {
    async function load() {
      const all = await knowledgeRepo.searchFormulas('');
      setFormulas(all);
    }
    load();
  }, []);

  const categories = ['all', ...Array.from(new Set(formulas.map(f => f.category)))];

  const filtered = formulas.filter(f => {
    const matchesSearch = search === '' ||
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.description.toLowerCase().includes(search.toLowerCase()) ||
      f.equationLaTeX.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || f.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="estreito flex flex-col gap-4">
      <div className="mt-2">
        <h1 className="text-[clamp(26px,3.5vw,36px)]">Fórmulas</h1>
        <p className="intro">{formulas.length} fórmulas com variáveis, hipóteses, limitações e erros comuns.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <Input label="Buscar" type="search" placeholder="Nome ou descrição" value={search} onChange={(e) => setSearch(e.target.value)} />
        <Select
          label="Categoria"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          options={categories.map((c) => ({ value: c, label: c === 'all' ? 'Todas' : c }))}
        />
      </div>

      <p role="status" className="intro">
        {filtered.length} resultado{filtered.length !== 1 ? 's' : ''}
        {filtered.length === 0 && search && `. Nenhuma fórmula encontrada para "${search}".`}
      </p>

      {filtered.map((formula) => (
        <article key={formula.id} className="folha folha-corpo">
          <h2 className="text-[19px]">{formula.name}</h2>
          <p className="text-[var(--suave)]">
            {formula.category}
            {formula.normativeRef && `, ${formula.normativeRef.standard}:${formula.normativeRef.version}`}
          </p>
          <p className="mt-1">{formula.description}</p>
          <Equacao latex={formula.equationLaTeX} />

          <details>
            <summary className="cursor-pointer py-2 font-bold text-[var(--acao)]">Variáveis e cuidados</summary>
            <div className="flex flex-col gap-4 pt-2">
              <table className="tabela">
                <caption className="sr-only">Variáveis de {formula.name}</caption>
                <tbody>
                  {formula.variables.map((v) => (
                    <tr key={v.symbol}>
                      <th scope="row"><b>{v.symbol}</b> {v.name}. <span className="text-[var(--suave)]">{v.description}</span></th>
                      <td className="!text-[16px]">{v.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Lista titulo="Hipóteses" itens={formula.hypotheses} />
              <Lista titulo="Limitações" itens={formula.limitations} />
              <Lista titulo="Erros comuns" itens={formula.commonErrors} />
              <Lista titulo="Aplicações" itens={formula.applications} />
              <Lista
                titulo="Referências"
                itens={formula.references.map((r) =>
                  `${r.author ? `${r.author}. ` : ''}${r.title}${r.year ? ` (${r.year})` : ''}${r.standard ? `, ${r.standard}` : ''}`)}
              />
            </div>
          </details>
        </article>
      ))}
    </div>
  );
}
