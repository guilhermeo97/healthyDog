// Espelha src/models/types/roles.ts da API
export type Role =
  | "admin"
  | "school_user"
  | "volunteer_user"
  | "guide_dog_user";

// Espelha PublicUser, em src/models/types/user.ts da API. Datas chegam como
// texto no JSON, e "acessType" é a grafia usada pela API.
export type User = {
  id: number;
  school: number;
  fullName: string;
  cpf: string;
  birthDate: string | null;
  acessType: Role;
  email: string;
  phone: string;
  address: string;
  guideDog: number | null;
  state: boolean | number;
  created: string;
};

export type School = {
  id: number;
  name: string;
  cnpj: string;
  email: string;
  phone: string;
  address: string;
  state: boolean;
};

// Valores do parâmetro :status das listagens: ativos, inativos ou todos
export type Status = 1 | 0 | 3;
