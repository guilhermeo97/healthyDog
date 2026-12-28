import { useCallback } from "react";
import { useNavigate, useParams } from "react-router";
import { api } from "../api/client";
import type { School } from "../api/types";
import { useLoad } from "../api/useLoad";
import { Form, TextField } from "../components/Form";
import { changes, text } from "../components/formData";
import { Loading } from "../components/Loading";
import { getSchool } from "./admin-api";
import { formatCnpj, onlyDigits } from "./labels";

// Cadastro quando não há :schoolId no endereço, edição quando há
export function SchoolFormPage() {
  const { schoolId } = useParams();
  const { state, reload } = useLoad(
    useCallback(
      async () => (schoolId ? await getSchool(schoolId) : null),
      [schoolId],
    ),
  );
  return (
    <Loading state={state} onRetry={reload}>
      {(school) => <SchoolForm school={school} />}
    </Loading>
  );
}

function SchoolForm({ school }: { school: School | null }) {
  const navigate = useNavigate();
  const title = school ? `Editar ${school.name}` : "Cadastrar escola";

  async function save(data: FormData) {
    const values = {
      name: text(data, "name"),
      cnpj: onlyDigits(text(data, "cnpj")),
      email: text(data, "email"),
      phone: text(data, "phone"),
      address: text(data, "address"),
    };
    if (school) {
      // Trocar só a pontuação do CNPJ não é uma mudança
      const saved = { ...school, cnpj: onlyDigits(school.cnpj) };
      await api.patch(`/school/${school.id}`, changes(saved, values));
    } else {
      await api.post("/school", values);
    }
    navigate("/escolas", {
      state: { notice: school ? "Alterações salvas." : "Escola cadastrada." },
    });
  }

  return (
    <>
      <title>{`${title} | HealthyDog`}</title>
      <h1>{title}</h1>
      <Form
        onSubmit={save}
        submitLabel={school ? "Salvar alterações" : "Cadastrar escola"}
        cancelTo="/escolas"
      >
        <TextField
          label="Nome"
          name="name"
          defaultValue={school?.name}
          // A API aceita 3 letras no cadastro, mas exige 5 na edição
          minLength={5}
          maxLength={100}
          required
        />
        <TextField
          label="CNPJ"
          name="cnpj"
          defaultValue={school ? formatCnpj(school.cnpj) : undefined}
          inputMode="numeric"
          pattern="\D*(\d\D*){14}"
          title="Digite os 14 números do CNPJ."
          maxLength={18}
          required
        />
        <TextField
          label="E-mail"
          name="email"
          type="email"
          defaultValue={school?.email}
          maxLength={100}
          required
        />
        <TextField
          label="Telefone com DDD"
          name="phone"
          type="tel"
          defaultValue={school?.phone}
          minLength={10}
          maxLength={20}
          required
        />
        <TextField
          label="Endereço"
          name="address"
          defaultValue={school?.address}
          minLength={5}
          maxLength={255}
          required
        />
      </Form>
    </>
  );
}
