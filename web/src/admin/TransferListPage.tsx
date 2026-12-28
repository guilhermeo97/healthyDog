import { useState } from "react";
import { Link } from "react-router";
import { api } from "../api/client";
import { useLoad } from "../api/useLoad";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { Loading } from "../components/Loading";
import { formatDay, today } from "../dates";
import { listDogs } from "../dogs/dogs-api";
import { listTransfers, listUsers, type Transfer } from "./admin-api";
import { useListNotice } from "./useListNotice";

type Named = Transfer & { dogName: string; personName: string };

async function loadTransfers(): Promise<Named[]> {
  const [transfers, dogs, users] = await Promise.all([
    listTransfers(),
    listDogs(3),
    listUsers(3),
  ]);
  return transfers.map((transfer) => ({
    ...transfer,
    dogName:
      dogs.find(({ id }) => id === transfer.guideDogId)?.name ??
      "Cão não encontrado",
    // Uma escola não vê os usuários das outras
    personName:
      users.find(({ id }) => id === transfer.userId)?.fullName ??
      "pessoa de outra escola",
  }));
}

function situation({ startDate, endDate }: Transfer): string | null {
  const now = today();
  if (startDate > now) return "Agendada";
  return !endDate || endDate >= now ? "Em andamento" : null;
}

export function TransferListPage() {
  const showNotice = useListNotice();
  const [deleting, setDeleting] = useState<Named | null>(null);
  const { state, reload } = useLoad(loadTransfers);

  return (
    <>
      <title>Transferências | HealthyDog</title>
      <div className="page-head">
        <h1>Transferências</h1>
        <Link to="/transferencias/nova" className="button">
          Registrar transferência
        </Link>
      </div>
      <Loading state={state} onRetry={reload}>
        {(transfers) =>
          transfers.length === 0 ? (
            <p>Nenhuma transferência registrada.</p>
          ) : (
            <ul className="records">
              {transfers.map((transfer) => {
                const tag = situation(transfer);
                const description = `transferência de ${transfer.dogName} para ${transfer.personName}, de ${formatDay(transfer.startDate)}`;
                return (
                  <li key={transfer.id}>
                    <p className="record-title">
                      <Link to={`/caes/${transfer.guideDogId}`}>
                        {transfer.dogName}
                      </Link>{" "}
                      para {transfer.personName}
                      {tag && <span className="tag">{tag}</span>}
                    </p>
                    <p className="record-info">
                      Início em {formatDay(transfer.startDate)}
                      {transfer.endDate &&
                        `, término em ${formatDay(transfer.endDate)}`}
                    </p>
                    <p className="record-notes">{transfer.transferReason}</p>
                    <div className="record-actions">
                      <Link
                        to={`/transferencias/${transfer.id}/editar`}
                        aria-label={`Editar ${description}`}
                      >
                        Editar
                      </Link>
                      <button
                        type="button"
                        className="link-danger"
                        aria-label={`Excluir ${description}`}
                        onClick={() => setDeleting(transfer)}
                      >
                        Excluir
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )
        }
      </Loading>
      {deleting && (
        <ConfirmDialog
          title="Excluir transferência?"
          confirmLabel="Excluir transferência"
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await api.delete(`/guide-dog-transfers/${deleting.id}`);
            setDeleting(null);
            reload();
            showNotice("Transferência excluída.");
          }}
        >
          <p>
            A transferência de {deleting.dogName} para {deleting.personName}, de{" "}
            {formatDay(deleting.startDate)}, será apagada de vez.
          </p>
        </ConfirmDialog>
      )}
    </>
  );
}
