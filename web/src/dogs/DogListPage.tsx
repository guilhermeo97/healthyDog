import { useCallback } from "react";
import { Link, useSearchParams } from "react-router";
import { useLoad } from "../api/useLoad";
import { useCurrentUser } from "../auth/auth-context";
import { canManageDogs } from "../auth/permissions";
import { Loading } from "../components/Loading";
import { formatAge, today } from "../dates";
import { listDogs, type Dog, type DogStatus } from "./dogs-api";
import { formatWeight, genderLabels } from "./labels";

const filters: { slug: string; label: string; status: DogStatus; empty: string }[] = [
  { slug: "ativos", label: "Ativos", status: 1, empty: "Nenhum cão ativo." },
  { slug: "inativos", label: "Inativos", status: 0, empty: "Nenhum cão inativo." },
  { slug: "todos", label: "Todos", status: 3, empty: "Nenhum cão cadastrado." },
];

export function DogListPage() {
  const user = useCurrentUser();
  const [params] = useSearchParams();
  const filter =
    filters.find(({ slug }) => slug === params.get("situacao")) ?? filters[0]!;
  const { status } = filter;
  const { state, reload } = useLoad(
    useCallback(() => listDogs(status), [status]),
  );

  return (
    <>
      <title>Cães-guia | HealthyDog</title>
      <div className="page-head">
        <h1>Cães-guia</h1>
        {canManageDogs(user) && (
          <Link to="/caes/novo" className="button">
            Cadastrar cão
          </Link>
        )}
      </div>
      <nav className="filters" aria-label="Situação">
        {filters.map(({ slug, label }) => (
          <Link
            key={slug}
            to={`?situacao=${slug}`}
            aria-current={slug === filter.slug ? "true" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      <Loading state={state} onRetry={reload}>
        {(dogs) =>
          dogs.length === 0 ? (
            <p>{filter.empty}</p>
          ) : (
            <ul className="records">
              {dogs.map((dog) => (
                <DogItem key={dog.id} dog={dog} />
              ))}
            </ul>
          )
        }
      </Loading>
    </>
  );
}

function DogItem({ dog }: { dog: Dog }) {
  return (
    <li>
      <p className="record-title">
        <Link to={`/caes/${dog.id}`}>{dog.name}</Link>
        {!dog.state && <span className="tag">Inativo</span>}
      </p>
      <p className="record-info">
        {[
          dog.breed,
          genderLabels[dog.gender].toLowerCase(),
          !dog.deathDate && formatAge(dog.birthDate, today()),
          formatWeight(dog.weight),
        ]
          .filter(Boolean)
          .join(", ")}
      </p>
    </li>
  );
}
