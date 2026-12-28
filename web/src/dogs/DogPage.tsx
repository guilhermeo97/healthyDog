import { useCallback, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { api } from "../api/client";
import type { School, User } from "../api/types";
import { useLoad } from "../api/useLoad";
import { useCurrentUser } from "../auth/auth-context";
import { canManageDogs } from "../auth/permissions";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { Loading } from "../components/Loading";
import { formatAge, formatDay, today } from "../dates";
import {
  getDog,
  listConsultations,
  listMedications,
  type Consultation,
  type Dog,
  type Medication,
} from "./dogs-api";
import {
  expiryOf,
  medicationLabels,
  newerApplication,
  SOON_DAYS,
  type Expiry,
  type Newer,
} from "./health";
import { formatVet, formatWeight, genderLabels } from "./labels";

// Nomes são um complemento: sem permissão para vê-los, a ficha abre mesmo assim
async function findNames(dog: Dog, user: User) {
  const canSeeSchool = user.acessType === "admin" || dog.schoolId === user.school;
  const [school, person] = await Promise.all([
    canSeeSchool
      ? api.getById<School>("/school", dog.schoolId).catch(() => null)
      : null,
    dog.userId && dog.userId !== user.id && canManageDogs(user)
      ? api.getById<User>("/user", dog.userId).catch(() => null)
      : null,
  ]);
  return {
    school: school?.name,
    person: dog.userId === user.id ? user.fullName : person?.fullName,
  };
}

export function DogPage() {
  const user = useCurrentUser();
  const { dogId = "" } = useParams();
  const { state, reload } = useLoad(
    useCallback(async () => {
      const dog = await getDog(dogId);
      const [medications, consultations, names] = await Promise.all([
        listMedications(dog.id),
        listConsultations(dog.id),
        findNames(dog, user),
      ]);
      return { dog, medications, consultations, names };
    }, [dogId, user]),
  );

  return (
    <Loading state={state} onRetry={reload}>
      {(data) => <DogRecord {...data} onChange={reload} />}
    </Loading>
  );
}

type Confirmation = {
  title: string;
  body: string;
  confirmLabel: string;
  path: string;
  notice: string;
};

type RecordProps = {
  dog: Dog;
  medications: Medication[];
  consultations: Consultation[];
  names: { school?: string; person?: string };
  onChange: () => void;
};

function DogRecord({
  dog,
  medications,
  consultations,
  names,
  onChange,
}: RecordProps) {
  const canManage = canManageDogs(useCurrentUser());
  const navigate = useNavigate();
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [reactivating, setReactivating] = useState(false);
  const now = today();

  function finish(notice: string) {
    setConfirmation(null);
    setReactivating(false);
    onChange();
    navigate(".", { replace: true, state: { notice } });
  }

  const expiring = medications
    .flatMap((medication) => {
      const expiry = expiryOf(medication, now);
      const newer = newerApplication(medication, medications);
      if (!expiry || newer?.kind === "renewed") return [];
      return [{ medication, expiry, newer }];
    })
    .sort((a, b) =>
      a.medication.expirationDate!.localeCompare(b.medication.expirationDate!),
    );

  const askToDeleteMedication = (medication: Medication) =>
    setConfirmation({
      title: "Excluir medicamento?",
      body: `${describe(medication)} será apagado de vez da ficha de ${dog.name}.`,
      confirmLabel: "Excluir medicamento",
      path: `/medication/${medication.id}`,
      notice: "Medicamento excluído.",
    });

  const askToDeleteConsultation = ({ id, consultationDate }: Consultation) =>
    setConfirmation({
      title: "Excluir consulta?",
      body: `A consulta de ${formatDay(consultationDate)} será apagada de vez da ficha de ${dog.name}.`,
      confirmLabel: "Excluir consulta",
      path: `/medical-consultation/${id}`,
      notice: "Consulta excluída.",
    });

  return (
    <>
      <title>{`${dog.name} | HealthyDog`}</title>
      <div className="page-head">
        <h1>
          {dog.name}
          {!dog.state && <span className="tag">Inativo</span>}
        </h1>
        {canManage && (
          <div className="actions">
            <Link to="editar" className="button-quiet">
              Editar cadastro
            </Link>
            {dog.state ? (
              <button
                type="button"
                className="button-quiet button-quiet-danger"
                onClick={() =>
                  setConfirmation({
                    title: `Inativar ${dog.name}?`,
                    body: "O cão sai da lista de ativos, mas a ficha e o histórico de saúde são mantidos. Você pode reativar depois.",
                    confirmLabel: "Inativar cão",
                    path: `/guidedog/${dog.id}`,
                    notice: "Cão inativado.",
                  })
                }
              >
                Inativar
              </button>
            ) : (
              <button
                type="button"
                className="button-quiet"
                onClick={() => setReactivating(true)}
              >
                Reativar
              </button>
            )}
          </div>
        )}
      </div>

      <dl className="details">
        <dt>Raça</dt>
        <dd>{dog.breed}</dd>
        <dt>Sexo</dt>
        <dd>{genderLabels[dog.gender]}</dd>
        <dt>Nascimento</dt>
        <dd>
          {formatDay(dog.birthDate)}
          {!dog.deathDate && ` (${formatAge(dog.birthDate, now)})`}
        </dd>
        <dt>Peso</dt>
        <dd>{formatWeight(dog.weight)}</dd>
        {names.school && (
          <>
            <dt>Escola</dt>
            <dd>{names.school}</dd>
          </>
        )}
        {(names.person || !dog.userId) && (
          <>
            <dt>Está com</dt>
            <dd>{names.person ?? "Ninguém"}</dd>
          </>
        )}
        {dog.retirementDate && (
          <>
            <dt>Aposentadoria</dt>
            <dd>{formatDay(dog.retirementDate)}</dd>
          </>
        )}
        {dog.deathDate && (
          <>
            <dt>Falecimento</dt>
            <dd>{formatDay(dog.deathDate)}</dd>
          </>
        )}
      </dl>

      <Section title="Vencimentos">
        {expiring.length === 0 ? (
          <p>Nada vencido nem vencendo nos próximos {SOON_DAYS} dias.</p>
        ) : (
          <ul className="records">
            {expiring.map(({ medication, expiry, newer }) => (
              <li key={medication.id}>
                <p className="record-title">
                  {medicationName(medication)}
                  <ExpiryTag expiry={expiry} />
                </p>
                <p className="record-info">
                  Vencimento em {formatDay(medication.expirationDate!)}
                  {medication.isMandatory && ", obrigatório"}
                </p>
                {newer && (
                  <p className="record-info">{newerNote(newer)}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section
        title="Medicamentos"
        action={
          <Link to="medicamentos/novo" className="button">
            Registrar medicamento
          </Link>
        }
      >
        {medications.length === 0 ? (
          <p>Nenhum medicamento registrado.</p>
        ) : (
          <ul className="records">
            {medications.map((medication) => (
              <li key={medication.id}>
                <p className="record-title">
                  {medicationName(medication)}
                  <MedicationTag
                    medication={medication}
                    all={medications}
                    now={now}
                  />
                </p>
                {medication.name && medication.manufacturer && (
                  <p className="record-info">
                    Fabricante: {medication.manufacturer}
                  </p>
                )}
                <p className="record-info">
                  Aplicação em {formatDay(medication.applicationDate)}
                  {medication.expirationDate &&
                    `, vencimento em ${formatDay(medication.expirationDate)}`}
                  {medication.isMandatory && ", obrigatório"}
                </p>
                <Vet record={medication} />
                <RecordActions
                  editTo={`medicamentos/${medication.id}/editar`}
                  description={describe(medication)}
                  onDelete={
                    canManage
                      ? () => askToDeleteMedication(medication)
                      : undefined
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section
        title="Consultas"
        action={
          <Link to="consultas/nova" className="button">
            Registrar consulta
          </Link>
        }
      >
        {consultations.length === 0 ? (
          <p>Nenhuma consulta registrada.</p>
        ) : (
          <ul className="records">
            {consultations.map((consultation) => (
              <li key={consultation.id}>
                <p className="record-title">
                  {formatDay(consultation.consultationDate)}
                  {consultation.consultationDate > now && (
                    <span className="tag">Agendada</span>
                  )}
                </p>
                <Vet record={consultation} />
                {consultation.consultationNotes && (
                  <p className="record-notes">{consultation.consultationNotes}</p>
                )}
                <RecordActions
                  editTo={`consultas/${consultation.id}/editar`}
                  description={`consulta de ${formatDay(consultation.consultationDate)}`}
                  onDelete={
                    canManage
                      ? () => askToDeleteConsultation(consultation)
                      : undefined
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </Section>

      {confirmation && (
        <ConfirmDialog
          title={confirmation.title}
          confirmLabel={confirmation.confirmLabel}
          onClose={() => setConfirmation(null)}
          onConfirm={async () => {
            await api.delete(confirmation.path);
            finish(confirmation.notice);
          }}
        >
          <p>{confirmation.body}</p>
        </ConfirmDialog>
      )}
      {reactivating && (
        <ConfirmDialog
          title={`Reativar ${dog.name}?`}
          confirmLabel="Reativar cão"
          onClose={() => setReactivating(false)}
          onConfirm={async () => {
            await api.patch(`/guidedog/${dog.id}`, { state: true });
            finish("Cão reativado.");
          }}
        >
          <p>O cão volta para a lista de ativos.</p>
        </ConfirmDialog>
      )}
    </>
  );
}

function newerNote({ medication, kind }: Newer): string {
  const date = formatDay(medication.applicationDate);
  return kind === "no-expiry"
    ? `Houve nova aplicação em ${date}, mas sem data de vencimento. Preencha a data para tirar este aviso.`
    : `Há uma aplicação mais recente do mesmo tipo: ${medicationName(medication)}, em ${date}. Se for do mesmo medicamento, preencha o mesmo nome nos dois registros para tirar este aviso.`;
}

// Registros antigos não têm nome, então o fabricante ajuda a diferenciar
function medicationName(medication: Medication): string {
  const { medicationType, name, manufacturer } = medication;
  return [medicationLabels[medicationType], name || manufacturer]
    .filter(Boolean)
    .join(" ");
}

function describe(medication: Medication): string {
  return `${medicationName(medication)} de ${formatDay(medication.applicationDate)}`;
}

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="section">
      <div className="page-head">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function MedicationTag({
  medication,
  all,
  now,
}: {
  medication: Medication;
  all: Medication[];
  now: string;
}) {
  const expiry = expiryOf(medication, now);
  const newer = newerApplication(medication, all);
  if (expiry && newer?.kind === "renewed") {
    return (
      <span className="tag">
        Nova aplicação em {formatDay(newer.medication.applicationDate)}
      </span>
    );
  }
  return <ExpiryTag expiry={expiry} />;
}

function ExpiryTag({ expiry }: { expiry: Expiry | null }) {
  if (!expiry) return null;
  return (
    <span className={expiry.overdue ? "tag tag-overdue" : "tag tag-soon"}>
      {expiry.label}
    </span>
  );
}

function Vet({ record }: { record: Medication | Consultation }) {
  const vet = formatVet(record.veterinarianName, record.veterinarianCrmv);
  return vet ? <p className="record-info">Veterinário: {vet}</p> : null;
}

function RecordActions({
  editTo,
  description,
  onDelete,
}: {
  editTo: string;
  description: string;
  onDelete: (() => void) | undefined;
}) {
  return (
    <div className="record-actions">
      <Link to={editTo} aria-label={`Editar ${description}`}>
        Editar
      </Link>
      {onDelete && (
        <button
          type="button"
          className="link-danger"
          aria-label={`Excluir ${description}`}
          onClick={onDelete}
        >
          Excluir
        </button>
      )}
    </div>
  );
}
