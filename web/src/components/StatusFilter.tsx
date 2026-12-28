import { Link } from "react-router";
import { statusOptions, useStatusFilter } from "./useStatusFilter";

// Rótulos na ordem ativos, inativos e todos, no gênero de cada tela
export function StatusFilter({ labels }: { labels: [string, string, string] }) {
  const current = useStatusFilter();
  return (
    <nav className="filters" aria-label="Situação">
      {statusOptions.map(({ slug, status }, index) => (
        <Link
          key={slug}
          to={`?situacao=${slug}`}
          aria-current={status === current ? "true" : undefined}
        >
          {labels[index]}
        </Link>
      ))}
    </nav>
  );
}
