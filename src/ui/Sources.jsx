/** Fontes de um aviso: na mesma linha, separadas por vírgula, quebrando só quando precisa. */
export function Sources({ fontes }) {
  return (
    <p className="note-src">
      {fontes.length > 1 ? 'Fontes: ' : 'Fonte: '}
      {fontes.map(([nome, url], i) => (
        <span key={url}>
          <a href={url} target="_blank" rel="noopener">{nome}</a>
          {i < fontes.length - 1 ? ', ' : '.'}
        </span>
      ))}
    </p>
  );
}
