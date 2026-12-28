import { useCallback, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { api } from "../api/client";
import type { User } from "../api/types";
import { useLoad } from "../api/useLoad";
import {
  Form,
  OptionalDateField,
  SelectField,
  TextAreaField,
  TextField,
} from "../components/Form";
import { changes, optionalText, text } from "../components/formData";
import { Loading } from "../components/Loading";
import { listDogs, type Dog } from "../dogs/dogs-api";
import { getTransfer, listUsers, type Transfer } from "./admin-api";

// Cadastro quando não há :transferId no endereço, edição quando há
export function TransferFormPage() {
  const { transferId } = useParams();
  const { state, reload } = useLoad(
    useCallback(async () => {
      const [transfer, dogs, users] = await Promise.all([
        transferId ? getTransfer(transferId) : null,
        listDogs(3),
        listUsers(3),
      ]);
      return { transfer, dogs, users };
    }, [transferId]),
  );
  return (
    <Loading state={state} onRetry={reload}>
      {(data) => <TransferForm {...data} />}
    </Loading>
  );
}

function TransferForm({
  transfer,
  dogs,
  users,
}: {
  transfer: Transfer | null;
  dogs: Dog[];
  users: User[];
}) {
  const navigate = useNavigate();
  const [dogId, setDogId] = useState(String(transfer?.guideDogId ?? ""));
  const [startDate, setStartDate] = useState(transfer?.startDate ?? "");
  const title = transfer ? "Editar transferência" : "Registrar transferência";

  const dog = dogs.find(({ id }) => String(id) === dogId);
  // Quem já está na transferência continua na lista, mesmo inativo
  const sameDog = String(transfer?.guideDogId) === dogId;
  const currentPerson = sameDog ? transfer?.userId : undefined;
  const people = users.filter(
    ({ id, school, state, acessType }) =>
      id === currentPerson ||
      (state &&
        school === dog?.schoolId &&
        (acessType === "volunteer_user" || acessType === "guide_dog_user")),
  );

  async function save(data: FormData) {
    const values = {
      guideDogId: Number(dogId),
      userId: Number(data.get("userId")),
      startDate,
      endDate: optionalText(data, "endDate"),
      transferReason: text(data, "transferReason"),
    };
    if (transfer) {
      await api.patch(
        `/guide-dog-transfers/${transfer.id}`,
        changes(transfer, values),
      );
    } else {
      await api.post("/guide-dog-transfers", values);
    }
    navigate("/transferencias", {
      state: {
        notice: transfer ? "Alterações salvas." : "Transferência registrada.",
      },
    });
  }

  return (
    <>
      <title>{`${title} | HealthyDog`}</title>
      <h1>{title}</h1>
      <p className="message">
        Este registro guarda o histórico. Para mudar com quem o cão está hoje,
        edite também o cadastro do cão.
      </p>
      <Form
        onSubmit={save}
        submitLabel={transfer ? "Salvar alterações" : title}
        cancelTo="/transferencias"
      >
        <SelectField
          label="Cão"
          name="guideDogId"
          value={dogId}
          onChange={(event) => setDogId(event.target.value)}
          required
        >
          <option value="" disabled>
            Escolha
          </option>
          {dogs
            .filter(({ id, state }) => state || id === transfer?.guideDogId)
            .map(({ id, name, state }) => (
              <option key={id} value={id}>
                {name}
                {!state && " (inativo)"}
              </option>
            ))}
        </SelectField>
        <SelectField
          // Recomeça a escolha quando o cão muda, porque a escola pode ser outra
          key={dogId}
          label="Para quem o cão vai"
          name="userId"
          defaultValue={currentPerson ?? ""}
          hint={
            dog && people.length === 0
              ? "A escola deste cão não tem família socializadora nem usuário de cão-guia ativo."
              : "Famílias socializadoras e usuários de cão-guia da escola do cão."
          }
          required
        >
          <option value="" disabled>
            {dog ? "Escolha" : "Escolha primeiro o cão"}
          </option>
          {people.map(({ id, fullName, state }) => (
            <option key={id} value={id}>
              {fullName}
              {!state && " (inativo)"}
            </option>
          ))}
          {currentPerson && !people.some(({ id }) => id === currentPerson) && (
            <option value={currentPerson}>Pessoa atual (outra escola)</option>
          )}
        </SelectField>
        <TextField
          label="Data de início"
          name="startDate"
          type="date"
          value={startDate}
          onChange={(event) => setStartDate(event.target.value)}
          required
        />
        <OptionalDateField
          label="Data de término"
          name="endDate"
          saved={transfer?.endDate}
          min={startDate}
        />
        <TextAreaField
          label="Motivo"
          name="transferReason"
          defaultValue={transfer?.transferReason}
          required
        />
      </Form>
    </>
  );
}
