import { EditorBar } from '../../ui/form.jsx';
import { CaloriesSection } from './CaloriesSection.jsx';

/** #config/calorias: o cálculo completo das calorias do dia. */
export default function CaloriesPage() {
  return (
    <>
      <EditorBar back="#config" title="Calorias do dia" sub="Estimativa para a meta da dieta" semVoltarNoPc />
      <CaloriesSection />
    </>
  );
}
