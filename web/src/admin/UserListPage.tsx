import { useCallback, useState } from "react";
import { Link } from "react-router";
import type { User } from "../api/types";
import { useLoad } from "../api/useLoad";
import { useCurrentUser } from "../auth/auth-context";
import { canManageUser } from "../auth/permissions";
import { Loading } from "../components/Loading";
import { StatusFilter } from "../components/StatusFilter";
import { useStatusFilter } from "../components/useStatusFilter";
import { listDogs, type Dog } from "../dogs/dogs-api";
import { listSchools, listUsers } from "./admin-api";
import { formatCpf, roleLabels } from "./labels";
import { StateDialog, type StateChange } from "./StateDialog";
import { useListNotice } from "./useListNotice";

const empty = {
  1: "Nenhum usuário ativo.",
  0: "Nenhum usuário inativo.",
  3: "Nenhum usuário cadastrado.",
};

export function UserListPage() {
  const status = useStatusFilter();
  const showNotice = useListNotice();
  const [change, setChange] = useState<StateChange | null>(null);
  const { state, reload } = useLoad(
    useCallback(async () => {
      const [users, schools, dogs] = await Promise.all([
        listUsers(status),
        listSchools(3),
        listDogs(3),
      ]);
      return { users, schools, dogs };
    }, [status]),
  );

  return (
    <>
      <title>Usuários | HealthyDog</title>
      <div className="page-head">
        <h1>Usuários</h1>
        <Link to="/usuarios/novo" className="button">
          Cadastrar usuário
        </Link>
      </div>
      <StatusFilter labels={["Ativos", "Inativos", "Todos"]} />
      <Loading state={state} onRetry={reload}>
        {({ users, schools, dogs }) =>
          users.length === 0 ? (
            <p>{empty[status]}</p>
          ) : (
            <ul className="records">
              {users.map((user) => (
                <UserItem
                  key={user.id}
                  user={user}
                  school={schools.find(({ id }) => id === user.school)?.name}
                  // A API liga cão e pessoa pelos dois lados
                  dogs={dogs.filter(
                    ({ id, userId }) =>
                      userId === user.id || id === user.guideDog,
                  )}
                  onChangeState={setChange}
                />
              ))}
            </ul>
          )
        }
      </Loading>
      {change && (
        <StateDialog
          change={change}
          inactivateText="A pessoa não consegue mais entrar no sistema. O cadastro e o histórico são mantidos, e você pode reativar depois."
          reactivateText="A pessoa volta a poder entrar no sistema com a mesma senha."
          onClose={() => setChange(null)}
          onDone={(notice) => {
            setChange(null);
            reload();
            showNotice(notice);
          }}
        />
      )}
    </>
  );
}

function UserItem({
  user,
  school,
  dogs,
  onChangeState,
}: {
  user: User;
  school: string | undefined;
  dogs: Dog[];
  onChangeState: (change: StateChange) => void;
}) {
  const currentUser = useCurrentUser();
  const active = Boolean(user.state);
  const isSelf = user.id === currentUser.id;
  return (
    <li>
      <p className="record-title">
        {user.fullName}
        {isSelf && <span className="tag">Você</span>}
        {!active && <span className="tag">Inativo</span>}
      </p>
      <p className="record-info">
        {[roleLabels[user.acessType], school].filter(Boolean).join(", ")}
      </p>
      <p className="record-info">CPF {formatCpf(user.cpf)}</p>
      <p className="record-info">
        {user.email}, {user.phone}
      </p>
      {dogs.length > 0 && (
        <p className="record-info">
          {dogs.length === 1 ? "Cão: " : "Cães: "}
          {dogs.map((dog, index) => (
            <span key={dog.id}>
              {index > 0 && ", "}
              <Link to={`/caes/${dog.id}`}>{dog.name}</Link>
            </span>
          ))}
        </p>
      )}
      {canManageUser(currentUser, user) && (
        <div className="record-actions">
          <Link
            to={`/usuarios/${user.id}/editar`}
            aria-label={`Editar ${user.fullName}`}
          >
            Editar
          </Link>
          {/* Quem se inativasse perderia o acesso na hora */}
          {!isSelf && (
            <button
              type="button"
              className={active ? "link-danger" : undefined}
              aria-label={`${active ? "Inativar" : "Reativar"} ${user.fullName}`}
              onClick={() =>
                onChangeState({
                  path: `/user/${user.id}`,
                  name: user.fullName,
                  active,
                })
              }
            >
              {active ? "Inativar" : "Reativar"}
            </button>
          )}
        </div>
      )}
    </li>
  );
}
