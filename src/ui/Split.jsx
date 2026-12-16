import { useMedia } from '../core/useMedia.js';

/**
 * Tela do dia com coluna de resumo. No celular fica tudo numa coluna, na ordem top → children → bottom.
 * No computador, `children` vai para a coluna principal e `top` + `bottom` para a coluna de resumo ao lado (fixa ao rolar).
 */
export function Split({ top, bottom, children }) {
  const wide = useMedia();
  if (!wide)
    return (
      <>
        {top}
        {children}
        {bottom}
      </>
    );
  return (
    <div className="pg">
      <div className="pg-main">{children}</div>
      <aside className="pg-rail">
        {top}
        {bottom}
      </aside>
    </div>
  );
}
