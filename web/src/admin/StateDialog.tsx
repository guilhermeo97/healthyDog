import { api } from "../api/client";
import { ConfirmDialog } from "../components/ConfirmDialog";

export type StateChange = {
  // Recurso na API, como "/school/1"
  path: string;
  name: string;
  active: boolean;
};

type Props = {
  change: StateChange;
  inactivateText: string;
  reactivateText: string;
  onClose: () => void;
  onDone: (notice: string) => void;
};

// Inativa com DELETE, que na API não apaga o cadastro, e reativa com PATCH
export function StateDialog({
  change: { path, name, active },
  inactivateText,
  reactivateText,
  onClose,
  onDone,
}: Props) {
  return (
    <ConfirmDialog
      title={`${active ? "Inativar" : "Reativar"} ${name}?`}
      confirmLabel={active ? "Inativar" : "Reativar"}
      onClose={onClose}
      onConfirm={async () => {
        await (active ? api.delete(path) : api.patch(path, { state: true }));
        onDone(`Cadastro ${active ? "inativado" : "reativado"}: ${name}.`);
      }}
    >
      <p>{active ? inactivateText : reactivateText}</p>
    </ConfirmDialog>
  );
}
