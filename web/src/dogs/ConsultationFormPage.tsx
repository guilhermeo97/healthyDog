import { useCallback } from "react";
import { useNavigate, useParams } from "react-router";
import { api, ApiError } from "../api/client";
import { useLoad } from "../api/useLoad";
import { useCurrentUser } from "../auth/auth-context";
import { Form, TextAreaField, TextField } from "../components/Form";
import { changes, text } from "../components/formData";
import { Loading } from "../components/Loading";
import {
  getConsultation,
  getDog,
  type Consultation,
  type Dog,
} from "./dogs-api";

export function ConsultationFormPage() {
  const { dogId = "", consultationId } = useParams();
  const { state, reload } = useLoad(
    useCallback(async () => {
      const [dog, consultation] = await Promise.all([
        getDog(dogId),
        consultationId ? getConsultation(consultationId) : null,
      ]);
      if (consultation && consultation.guideDogId !== dog.id) {
        throw new ApiError(404, ["Registro não encontrado."]);
      }
      return { dog, consultation };
    }, [dogId, consultationId]),
  );
  return (
    <Loading state={state} onRetry={reload}>
      {(data) => <ConsultationForm {...data} />}
    </Loading>
  );
}

function ConsultationForm({
  dog,
  consultation,
}: {
  dog: Dog;
  consultation: Consultation | null;
}) {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const title = consultation ? "Editar consulta" : "Registrar consulta";

  async function save(data: FormData) {
    const values = {
      consultationDate: text(data, "consultationDate"),
      veterinarianName: text(data, "veterinarianName"),
      veterinarianCrmv: text(data, "veterinarianCrmv"),
      // Texto vazio, ao contrário de null, a API aceita para limpar o campo
      consultationNotes: text(data, "consultationNotes"),
    };
    if (consultation) {
      await api.patch(
        `/medical-consultation/${consultation.id}`,
        changes(consultation, values),
      );
    } else {
      await api.post("/medical-consultation", {
        ...values,
        guideDogId: dog.id,
        userId: user.id,
      });
    }
    navigate(`/caes/${dog.id}`, {
      state: {
        notice: consultation ? "Alterações salvas." : "Consulta registrada.",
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
        submitLabel={consultation ? "Salvar alterações" : "Registrar consulta"}
        cancelTo={`/caes/${dog.id}`}
      >
        <TextField
          label="Data da consulta"
          name="consultationDate"
          type="date"
          defaultValue={consultation?.consultationDate}
          hint="Pode ser uma data futura, para uma consulta agendada."
          required
        />
        <TextField
          label="Nome do veterinário"
          name="veterinarianName"
          defaultValue={consultation?.veterinarianName}
          maxLength={255}
          required
        />
        <TextField
          label="CRMV"
          name="veterinarianCrmv"
          defaultValue={consultation?.veterinarianCrmv}
          maxLength={20}
        />
        <TextAreaField
          label="Observações"
          name="consultationNotes"
          defaultValue={consultation?.consultationNotes}
        />
      </Form>
    </>
  );
}
