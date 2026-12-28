import { api } from "../api/client";
import { toDay } from "../dates";

// Espelham src/models/types/ da API, já com datas em "AAAA-MM-DD"
export type Dog = {
  id: number;
  schoolId: number;
  userId: number | null;
  name: string;
  gender: "M" | "F";
  breed: string;
  birthDate: string;
  deathDate: string | null;
  retirementDate: string | null;
  weight: number;
  state: boolean;
};

export type MedicationType = "VACCINE" | "DEWORMER" | "ANTIPARASITIC";

export type Medication = {
  id: number;
  guideDogId: number;
  userId: number | null;
  manufacturer: string;
  applicationDate: string;
  expirationDate: string | null;
  isMandatory: boolean;
  veterinarianCrmv: string;
  veterinarianName: string;
  medicationType: MedicationType;
  // Vazio nos registros anteriores ao campo
  name: string;
};

export type Consultation = {
  id: number;
  guideDogId: number;
  userId: number | null;
  consultationDate: string;
  veterinarianCrmv: string;
  veterinarianName: string;
  consultationNotes: string;
};

// Valores do parâmetro :status de /guidedog/all
export type DogStatus = 0 | 1 | 3;

// O MySQL devolve decimal como texto ("28.50")
function readDog(row: Dog): Dog {
  return {
    ...row,
    birthDate: toDay(row.birthDate),
    deathDate: toDay(row.deathDate),
    retirementDate: toDay(row.retirementDate),
    weight: Number(row.weight),
  };
}

// O MySQL devolve booleano como 0 ou 1, e os textos podem ser null no banco
function readMedication(row: Medication): Medication {
  return {
    ...row,
    manufacturer: row.manufacturer ?? "",
    applicationDate: toDay(row.applicationDate),
    expirationDate: toDay(row.expirationDate),
    isMandatory: Boolean(row.isMandatory),
    name: row.name ?? "",
    veterinarianCrmv: row.veterinarianCrmv ?? "",
    veterinarianName: row.veterinarianName ?? "",
  };
}

function readConsultation(row: Consultation): Consultation {
  return {
    ...row,
    consultationDate: toDay(row.consultationDate),
    veterinarianCrmv: row.veterinarianCrmv ?? "",
    veterinarianName: row.veterinarianName ?? "",
    consultationNotes: row.consultationNotes ?? "",
  };
}

export async function listDogs(status: DogStatus): Promise<Dog[]> {
  const rows = await api.get<Dog[]>(`/guidedog/all/${status}`);
  return rows.map(readDog).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

export async function getDog(id: string): Promise<Dog> {
  return readDog(await api.getById<Dog>("/guidedog", id));
}

// A API não filtra por cão, então a lista inteira vem e é filtrada aqui
export async function listMedications(dogId: number): Promise<Medication[]> {
  const rows = await api.get<Medication[]>("/medication/all");
  return rows
    .filter((row) => row.guideDogId === dogId)
    .map(readMedication)
    .sort((a, b) => b.applicationDate.localeCompare(a.applicationDate));
}

export async function listConsultations(dogId: number): Promise<Consultation[]> {
  const rows = await api.get<Consultation[]>("/medical-consultation/all");
  return rows
    .filter((row) => row.guideDogId === dogId)
    .map(readConsultation)
    .sort((a, b) => b.consultationDate.localeCompare(a.consultationDate));
}

export async function getMedication(id: string): Promise<Medication> {
  return readMedication(await api.getById<Medication>("/medication", id));
}

export async function getConsultation(id: string): Promise<Consultation> {
  return readConsultation(
    await api.getById<Consultation>("/medical-consultation", id),
  );
}
