import { useCallback, useState } from "react";
import { Link } from "react-router";
import { useLoad } from "../api/useLoad";
import { useCurrentUser } from "../auth/auth-context";
import { canManageSchools } from "../auth/permissions";
import { Loading } from "../components/Loading";
import { StatusFilter } from "../components/StatusFilter";
import { useStatusFilter } from "../components/useStatusFilter";
import { listSchools } from "./admin-api";
import { formatCnpj } from "./labels";
import { StateDialog, type StateChange } from "./StateDialog";
import { useListNotice } from "./useListNotice";

const empty = {
  1: "Nenhuma escola ativa.",
  0: "Nenhuma escola inativa.",
  3: "Nenhuma escola cadastrada.",
};

export function SchoolListPage() {
  const canManage = canManageSchools(useCurrentUser());
  const status = useStatusFilter();
  const showNotice = useListNotice();
  const [change, setChange] = useState<StateChange | null>(null);
  const { state, reload } = useLoad(
    useCallback(() => listSchools(status), [status]),
  );

  return (
    <>
      <title>Escolas | HealthyDog</title>
      <div className="page-head">
        <h1>Escolas</h1>
        {canManage && (
          <Link to="/escolas/nova" className="button">
            Cadastrar escola
          </Link>
        )}
      </div>
      <StatusFilter labels={["Ativas", "Inativas", "Todas"]} />
      <Loading state={state} onRetry={reload}>
        {(schools) =>
          schools.length === 0 ? (
            <p>{empty[status]}</p>
          ) : (
            <ul className="records">
              {schools.map((school) => (
                <li key={school.id}>
                  <p className="record-title">
                    {school.name}
                    {!school.state && <span className="tag">Inativa</span>}
                  </p>
                  <p className="record-info">CNPJ {formatCnpj(school.cnpj)}</p>
                  <p className="record-info">
                    {school.email}, {school.phone}
                  </p>
                  <p className="record-info">{school.address}</p>
                  <div className="record-actions">
                    <Link
                      to={`/escolas/${school.id}/editar`}
                      aria-label={`Editar ${school.name}`}
                    >
                      Editar
                    </Link>
                    {canManage && (
                      <button
                        type="button"
                        className={school.state ? "link-danger" : undefined}
                        aria-label={`${school.state ? "Inativar" : "Reativar"} ${school.name}`}
                        onClick={() =>
                          setChange({
                            path: `/school/${school.id}`,
                            name: school.name,
                            active: school.state,
                          })
                        }
                      >
                        {school.state ? "Inativar" : "Reativar"}
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )
        }
      </Loading>
      {change && (
        <StateDialog
          change={change}
          inactivateText="A escola sai da lista de ativas, mas os cães, os usuários e o histórico são mantidos. Os usuários dela continuam podendo entrar no sistema."
          reactivateText="A escola volta para a lista de ativas."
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
