import { recipes } from '../content/index.js';
import { Leaf } from '../components/icons.jsx';

/** Seção "Molhos para salada", no fim da aba Dieta. */
export default function Molhos() {
  if (!recipes.length) return null;
  return (
    <section className="block" id="molhos" aria-labelledby="molhos-title">
      <div className="block-head">
        <span className="m-icon"><Leaf size={20} /></span>
        <div className="m-title">
          <h2 id="molhos-title">Molhos para salada</h2>
          <span className="m-sub">Valores aproximados por porção</span>
        </div>
      </div>
      {recipes.map((r) => (
        <article className="card sauce" key={r.id}>
          <div className="sauce-head">
            <h3>{r.titulo}</h3>
            {r.kcal != null && <span className="pill">~{r.kcal} kcal</span>}
          </div>
          <div className="md" dangerouslySetInnerHTML={{ __html: r.html }} />
        </article>
      ))}
    </section>
  );
}
