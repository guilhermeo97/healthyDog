import { useCallback, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { api, ApiError } from "../api/client";
import { useLoad } from "../api/useLoad";
import { useCurrentUser } from "../auth/auth-context";
import {
  Form,
  OptionalDateField,
  SelectField,
  TextField,
} from "../components/Form";
import { changes, optionalText, text } from "../components/formData";
import { Loading } from "../components/Loading";
import { today } from "../dates";
import {
  getDog,
  getMedication,
  listMedications,
  type Dog,
  type Medication,
  type MedicationType,
} from "./dogs-api";
import { medicationLabels } from "./health";

export function MedicationFormPage() {
  const { dogId = "", medicationId } = useParams();
  const { state, reload } = useLoad(
    useCallback(async () => {
      const [dog, medication] = await Promise.all([
        getDog(dogId),
        medicationId ? getMedication(medicationId) : null,
      ]);
      if (medication && medication.guideDogId !== dog.id) {
        throw new ApiError(404, ["Registro não encontrado."]);
      }
      const names = (await listMedications(dog.id)).map(({ name }) => name);
      return {
        dog,
        medication,
        knownNames: [...new Set(names)].filter(Boolean),
      };
    }, [dogId, medicationId]),
  );
  return (
    <Loading state={state} onRetry={reload}>
      {(data) => <MedicationForm {...data} />}
    </Loading>
  );
}

function MedicationForm({
  dog,
  medication,
  knownNames,
}: {
  dog: Dog;
  medication: Medication | null;
  knownNames: string[];
}) {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const [applicationDate, setApplicationDate] = useState(
    medication?.applicationDate ?? today(),
  );
  const title = medication ? "Editar medicamento" : "Registrar medicamento";

  async function save(data: FormData) {
    const values = {
      medicationType: text(data, "medicationType") as MedicationType,
      name: text(data, "name"),
      manufacturer: text(data, "manufacturer"),
      applicationDate,
      expirationDate: optionalText(data, "expirationDate"),
      isMandatory: data.has("isMandatory"),
      veterinarianName: text(data, "veterinarianName"),
      veterinarianCrmv: text(data, "veterinarianCrmv"),
    };
    if (medication) {
      await api.patch(
        `/medication/${medication.id}`,
        changes(medication, values),
      );
    } else {
      await api.post("/medication", {
        ...values,
        guideDogId: dog.id,
        userId: user.id,
      });
    }
    navigate(`/caes/${dog.id}`, {
      state: {
        notice: medication ? "Alterações salvas." : "Medicamento registrado.",
      },
    });
  }

  return (
    <>
      <title>{`${title} de ${dog.name} | HealthyDog`}</title>
      <h1>
        {title} de {dog.name}
      </h1>
      <Form
        onSubmit={save}
        submitLabel={medication ? "Salvar alterações" : "Registrar medicamento"}
        cancelTo={`/caes/${dog.id}`}
      >
        <SelectField
          label="Tipo"
          name="medicationType"
          defaultValue={medication?.medicationType ?? ""}
          required
        >
          <option value="" disabled>
            Escolha
          </option>
          {Object.entries(medicationLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Nome"
          name="name"
          defaultValue={medication?.name}
          maxLength={100}
          list="known-names"
          hint="Por exemplo, antirrábica ou V10. Repita o nome ao renovar, para o vencimento anterior deixar de valer."
          required
        />
        <datalist id="known-names">
          {knownNames.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <TextField
          label="Fabricante"
          name="manufacturer"
          defaultValue={medication?.manufacturer}
          maxLength={255}
          required
        />
        <TextField
          label="Data de aplicação"
          name="applicationDate"
          type="date"
          max={today()}
          value={applicationDate}
          onChange={(event) => setApplicationDate(event.target.value)}
          required
        />
        <OptionalDateField
          label="Data de vencimento"
          name="expirationDate"
          saved={medication?.expirationDate}
          min={applicationDate}
          hint="Quando a proteção acaba ou a próxima dose é devida."
        />
        <label className="checkbox">
          <input
            type="checkbox"
            name="isMandatory"
            defaultChecked={medication?.isMandatory}
          />
          É obrigatório
        </label>
        <TextField
          label="Nome do veterinário"
          name="veterinarianName"
          defaultValue={medication?.veterinarianName}
          maxLength={255}
        />
        <TextField
          label="CRMV"
          name="veterinarianCrmv"
          defaultValue={medication?.veterinarianCrmv}
          maxLength={20}
        />
      </Form>
    </>
  );
}
