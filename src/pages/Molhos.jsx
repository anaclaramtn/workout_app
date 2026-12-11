import { recipes } from '../content/index.js';

export default function Molhos() {
  return (
    <>
      <p className="small muted intro">Molhos para salada de alface. Valores aproximados por porção.</p>
      {recipes.map((r) => (
        <div className="card sauce" key={r.id}>
          <div className="card-head">
            <h2>{r.titulo}</h2>
            {r.kcal != null && <span className="kc">~{r.kcal} kcal</span>}
          </div>
          <div className="md" dangerouslySetInnerHTML={{ __html: r.html }} />
        </div>
      ))}
    </>
  );
}
