import { useCallback } from "react";
import { useNavigate, useParams } from "react-router";
import { api } from "../api/client";
import type { Role, School, User } from "../api/types";
import { useLoad } from "../api/useLoad";
import { useAuth, useCurrentUser } from "../auth/auth-context";
import { Form, SelectField, TextField } from "../components/Form";
import { changes, text } from "../components/formData";
import { Loading } from "../components/Loading";
import { today } from "../dates";
import { getUser, listSchools } from "./admin-api";
import { formatCpf, onlyDigits, roleLabels } from "./labels";

// Cadastro quando não há :userId no endereço, edição quando há
export function UserFormPage() {
  const { userId } = useParams();
  const { state, reload } = useLoad(
    useCallback(async () => {
      const [target, schools] = await Promise.all([
        userId ? getUser(userId) : null,
        listSchools(1),
      ]);
      return { target, schools };
    }, [userId]),
  );
  return (
    <Loading state={state} onRetry={reload}>
      {(data) => <UserForm {...data} />}
    </Loading>
  );
}

function UserForm({
  target,
  schools,
}: {
  target: User | null;
  schools: School[];
}) {
  const { reload: reloadSession } = useAuth();
  const currentUser = useCurrentUser();
  const navigate = useNavigate();
  const isAdmin = currentUser.acessType === "admin";
  const isSelf = target?.id === currentUser.id;
  const title = target ? `Editar ${target.fullName}` : "Cadastrar usuário";
  const roles = (Object.keys(roleLabels) as Role[]).filter(
    (role) => isAdmin || role !== "admin",
  );

  async function save(data: FormData) {
    const values = {
      fullName: text(data, "fullName"),
      cpf: onlyDigits(text(data, "cpf")),
      birthDate: text(data, "birthDate"),
      email: text(data, "email"),
      phone: text(data, "phone"),
      address: text(data, "address"),
      school: isAdmin
        ? Number(data.get("school"))
        : (target?.school ?? currentUser.school),
      acessType: isSelf
        ? currentUser.acessType
        : (text(data, "acessType") as Role),
    };
    // Sem text(), porque espaços fazem parte da senha
    const password = String(data.get("password") ?? "");
    if (target) {
      // Trocar só a pontuação do CPF não é uma mudança
      const saved = { ...target, cpf: onlyDigits(target.cpf) };
      await api.patch(`/user/${target.id}`, {
        ...changes(saved, values),
        ...(password && { password }),
      });
    } else {
      await api.post("/user", { ...values, password });
    }
    navigate("/usuarios", {
      state: { notice: target ? "Alterações salvas." : "Usuário cadastrado." },
    });
    // Atualiza o nome e a escola de quem está logado
    if (isSelf) reloadSession();
  }

  return (
    <>
      <title>{`${title} | HealthyDog`}</title>
      <h1>{title}</h1>
      <Form
        onSubmit={save}
        submitLabel={target ? "Salvar alterações" : "Cadastrar usuário"}
        cancelTo="/usuarios"
      >
        <TextField
          label="Nome completo"
          name="fullName"
          defaultValue={target?.fullName}
          minLength={3}
          maxLength={255}
          autoComplete="off"
          required
        />
        <TextField
          label="CPF"
          name="cpf"
          defaultValue={target ? formatCpf(target.cpf) : undefined}
          inputMode="numeric"
          pattern="\D*(\d\D*){11}"
          title="Digite os 11 números do CPF."
          maxLength={14}
          autoComplete="off"
          required
        />
        <TextField
          label="Data de nascimento"
          name="birthDate"
          type="date"
          max={today()}
          defaultValue={target?.birthDate ?? undefined}
          required
        />
        {isAdmin && (
          <SelectField
            label="Escola"
            name="school"
            defaultValue={target?.school ?? ""}
            required
          >
            <option value="" disabled>
              Escolha
            </option>
            {schools.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
            {target && !schools.some(({ id }) => id === target.school) && (
              <option value={target.school}>Escola atual (inativa)</option>
            )}
          </SelectField>
        )}
        {/* Ninguém troca o próprio perfil, para não perder o acesso sem querer */}
        {!isSelf && (
          <SelectField
            label="Perfil de acesso"
            name="acessType"
            defaultValue={target?.acessType ?? ""}
            hint="Administração vê tudo, e Escola gerencia a própria escola. Os outros perfis veem e registram a saúde do cão que está com eles."
            required
          >
            <option value="" disabled>
              Escolha
            </option>
            {roles.map((role) => (
              <option key={role} value={role}>
                {roleLabels[role]}
              </option>
            ))}
          </SelectField>
        )}
        <TextField
          label="E-mail"
          name="email"
          type="email"
          hint="É com ele que a pessoa entra no sistema."
          defaultValue={target?.email}
          maxLength={255}
          autoComplete="off"
          required
        />
        <TextField
          label="Telefone com DDD"
          name="phone"
          type="tel"
          defaultValue={target?.phone}
          minLength={10}
          maxLength={20}
          autoComplete="off"
          required
        />
        <TextField
          label="Endereço"
          name="address"
          defaultValue={target?.address}
          minLength={5}
          maxLength={255}
          autoComplete="off"
          required
        />
        <TextField
          label={target ? "Nova senha" : "Senha"}
          name="password"
          type="password"
          hint={
            target
              ? "Deixe em branco para manter a senha atual. Mínimo de 6 caracteres."
              : "Mínimo de 6 caracteres."
          }
          minLength={6}
          autoComplete="new-password"
          required={!target}
        />
      </Form>
    </>
  );
}
