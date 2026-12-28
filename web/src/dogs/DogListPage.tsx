import { useCallback } from "react";
import { Link } from "react-router";
import { useLoad } from "../api/useLoad";
import { useCurrentUser } from "../auth/auth-context";
import { canManageDogs } from "../auth/permissions";
import { Loading } from "../components/Loading";
import { StatusFilter } from "../components/StatusFilter";
import { useStatusFilter } from "../components/useStatusFilter";
import { formatAge, today } from "../dates";
import { listDogs, type Dog } from "./dogs-api";
import { formatWeight, genderLabels } from "./labels";

const empty = {
  1: "Nenhum cão ativo.",
  0: "Nenhum cão inativo.",
  3: "Nenhum cão cadastrado.",
};

export function DogListPage() {
  const user = useCurrentUser();
  const status = useStatusFilter();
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
      <StatusFilter labels={["Ativos", "Inativos", "Todos"]} />
      <Loading state={state} onRetry={reload}>
        {(dogs) =>
          dogs.length === 0 ? (
            <p>{empty[status]}</p>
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
