import { lazy, Suspense, useState } from 'react';
import { Inline } from '../../ui/controls.jsx';
import { Plus, X } from '../../ui/icons.jsx';

// A busca é a mesma do editor (com recentes e rápidos); só é baixada quando aberta
const FoodSearch = lazy(() => import('./editor/FoodSearch.jsx').then((m) => ({ default: m.FoodSearch })));

/**
 * O que foi comido a mais num dia, sem mexer na ficha: a lista (com × para tirar)
 * e o botão que abre a busca de alimentos.
 */
export function DayFoods({ items, onAdd, onRemove, label = 'Comi outra coisa', separada = false }) {
  const [busca, setBusca] = useState(false);
  return (
    <div className="day-foods">
      {items.length > 0 && separada && <p className="day-sep">Adicionado por fora</p>}
      {items.length > 0 && (
        <ul className="receipt day-list">
          {items.map((it) => (
            <li key={it.id}>
              <Inline className="r-txt" text={it.texto} />
              {it.kcal != null && <span className="r-val">{Math.round(it.kcal)}</span>}
              <button type="button" className="day-rm" aria-label={`Tirar ${it.texto} deste dia`} onClick={() => onRemove(it.id)}>
                <X size={15} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="edit-link add-food day-add" onClick={() => setBusca(true)}>
        <Plus size={15} /> {label}
      </button>
      {busca && (
        <Suspense fallback={null}>
          <FoodSearch onPick={onAdd} onClose={() => setBusca(false)} />
        </Suspense>
      )}
    </div>
  );
}
