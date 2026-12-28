export type User = {
  id?: number | null | undefined;
  school: number | null | undefined;
  fullName: string | null | undefined;
  cpf: string | null | undefined;
  birthDate: Date | null | undefined;
  acessType: string | null | undefined;
  email: string | null | undefined;
  phone: string | null | undefined;
  address: string | null | undefined;
  password: string | null | undefined;
  guideDog?: number | null | undefined;
  state: boolean | null | undefined;
  created: Date | null | undefined;
};

// Usuário sem o hash da senha, seguro para devolver nas respostas da API
export type PublicUser = Omit<User, "password">;

// id,
// school,
// fullName,
// cpf,
// birthDate
// acessType,
// email,
// phone,
// password,
// guideDog,
// state,
// created
