import { useCallback, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { api } from "../api/client";
import type { School, User } from "../api/types";
import { useLoad } from "../api/useLoad";
import { useCurrentUser } from "../auth/auth-context";
import { canManageDogs } from "../auth/permissions";
import {
  Form,
  OptionalDateField,
  SelectField,
  TextField,
} from "../components/Form";
import { changes, optionalText, text } from "../components/formData";
import { Loading } from "../components/Loading";
import { today } from "../dates";
import { getDog, type Dog } from "./dogs-api";

type Options = { schools: School[]; users: User[] };

// Cadastro quando não há :dogId no endereço, edição quando há
export function DogFormPage() {
  if (canManageDogs(useCurrentUser())) return <DogFormLoader />;
  return (
    <>
      <title>Sem permissão | HealthyDog</title>
      <h1>Sem permissão</h1>
      <p>Só a escola e a administração cadastram e editam cães.</p>
    </>
  );
}

function DogFormLoader() {
  const { dogId } = useParams();
  const { state, reload } = useLoad(
    useCallback(async () => {
      const [dog, schools, users] = await Promise.all([
        dogId ? getDog(dogId) : null,
        api.get<School[]>("/school/all/1"),
        api.get<User[]>("/user/all/1"),
      ]);
      return { dog, options: { schools, users } };
    }, [dogId]),
  );
  return (
    <Loading state={state} onRetry={reload}>
      {({ dog, options }) => <DogForm dog={dog} options={options} />}
    </Loading>
  );
}

function DogForm({ dog, options }: { dog: Dog | null; options: Options }) {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const [schoolId, setSchoolId] = useState(
    String(dog?.schoolId ?? (user.acessType === "admin" ? "" : user.school)),
  );
  const [birthDate, setBirthDate] = useState(dog?.birthDate ?? "");
  const title = dog ? `Editar ${dog.name}` : "Cadastrar cão";

  const people = options.users.filter(
    ({ school, acessType, id }) =>
      String(school) === schoolId &&
      (acessType === "volunteer_user" ||
        acessType === "guide_dog_user" ||
        id === dog?.userId),
  );
  const sameSchool = String(dog?.schoolId) === schoolId;

  async function save(data: FormData) {
    const values = {
      schoolId: Number(schoolId),
      userId: Number(data.get("userId")) || null,
      name: text(data, "name"),
      gender: text(data, "gender") as Dog["gender"],
      breed: text(data, "breed"),
      birthDate,
      retirementDate: optionalText(data, "retirementDate"),
      deathDate: optionalText(data, "deathDate"),
      weight: Number(data.get("weight")),
    };
    const saved = dog
      ? await api.patch<Dog>(`/guidedog/${dog.id}`, changes(dog, values))
      : await api.post<Dog>("/guidedog", values);
    navigate(`/caes/${saved.id}`, {
      state: { notice: dog ? "Alterações salvas." : "Cão cadastrado." },
    });
  }

  return (
    <>
      <title>{`${title} | HealthyDog`}</title>
      <h1>{title}</h1>
      <Form
        onSubmit={save}
        submitLabel={dog ? "Salvar alterações" : "Cadastrar cão"}
        cancelTo={dog ? `/caes/${dog.id}` : "/caes"}
      >
        <TextField
          label="Nome"
          name="name"
          defaultValue={dog?.name}
          maxLength={100}
          required
        />
        <SelectField
          label="Sexo"
          name="gender"
          defaultValue={dog?.gender ?? ""}
          required
        >
          <option value="" disabled>
            Escolha
          </option>
          <option value="F">Fêmea</option>
          <option value="M">Macho</option>
        </SelectField>
        <TextField
          label="Raça"
          name="breed"
          defaultValue={dog?.breed}
          maxLength={100}
          required
        />
        <TextField
          label="Peso em kg"
          name="weight"
          type="number"
          min={0.01}
          max={999.99}
          step={0.01}
          defaultValue={dog?.weight}
          required
        />
        <TextField
          label="Data de nascimento"
          name="birthDate"
          type="date"
          max={today()}
          value={birthDate}
          onChange={(event) => setBirthDate(event.target.value)}
          required
        />
        {user.acessType === "admin" && (
          <SelectField
            label="Escola"
            name="schoolId"
            value={schoolId}
            onChange={(event) => setSchoolId(event.target.value)}
            required
          >
            <option value="" disabled>
              Escolha
            </option>
            {options.schools.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
            {dog && !options.schools.some(({ id }) => id === dog.schoolId) && (
              <option value={dog.schoolId}>Escola atual (inativa)</option>
            )}
          </SelectField>
        )}
        <SelectField
          // Recomeça a escolha quando a escola muda
          key={schoolId}
          label="Com quem o cão está"
          name="userId"
          defaultValue={(sameSchool && dog?.userId) || ""}
          // O PATCH da API ignora null, então não dá para desfazer a ligação
          required={Boolean(dog?.userId)}
          hint={
            dog?.userId
              ? "Você pode trocar a pessoa, mas não deixar o cão sem ninguém."
              : "Essa pessoa poderá ver o cão e registrar a saúde dele."
          }
        >
          <option value="" disabled={Boolean(dog?.userId)}>
            {dog?.userId ? "Escolha" : "Ninguém"}
          </option>
          {people.map(({ id, fullName }) => (
            <option key={id} value={id}>
              {fullName}
            </option>
          ))}
          {sameSchool &&
            dog?.userId &&
            !people.some(({ id }) => id === dog.userId) && (
              <option value={dog.userId}>Pessoa atual (inativa)</option>
            )}
        </SelectField>
        <OptionalDateField
          label="Data de aposentadoria"
          name="retirementDate"
          saved={dog?.retirementDate}
          min={birthDate}
        />
        <OptionalDateField
          label="Data de falecimento"
          name="deathDate"
          saved={dog?.deathDate}
          min={birthDate}
          max={today()}
        />
      </Form>
    </>
  );
}
