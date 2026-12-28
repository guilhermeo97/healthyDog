import { createInterface } from "node:readline/promises";
import { validate } from "class-validator";
import Database from "./database";
import SchoolModel from "../models/school.model";
import UserModel from "../models/user.model";
import CreateSchoolDto from "../controllers/dto/create-school.dto";
import CreateUserDto from "../controllers/dto/create-user.dto";
import { Role } from "../models/types/roles";
import { hashPassword } from "../utils/bcrypt";

/*
  Cria o primeiro usuário admin, já que POST /user exige estar logado
  Só funciona enquanto não existir nenhum admin ativo
  Como todo usuário pertence a uma escola, cria a primeira se não houver nenhuma
  Cada resposta pode vir de uma variável de ambiente ou ser digitada no terminal
*/
const terminal = createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function ask(label: string, envName: string): Promise<string> {
  return process.env[envName] ?? (await terminal.question(`${label}: `));
}

async function assertValid(dto: object) {
  const errors = await validate(dto);
  if (errors.length > 0) {
    const messages = errors.flatMap((error) =>
      Object.values(error.constraints || {}),
    );
    throw new Error(messages.join("; "));
  }
}

async function getSchoolId(): Promise<number> {
  const schools = await Database.query<any[]>(
    "SELECT id, name FROM schools WHERE state = 1 ORDER BY id",
  );
  if (schools.length > 0) {
    console.log("Escolas cadastradas:");
    schools.forEach((school) => console.log(`  ${school.id} - ${school.name}`));
    const id = Number(await ask("ID da escola do admin", "ADMIN_SCHOOL_ID"));
    if (!schools.some((school) => school.id === id)) {
      throw new Error("Escola não encontrada");
    }
    return id;
  }

  console.log("Nenhuma escola cadastrada. Informe os dados da primeira:");
  const dto = new CreateSchoolDto(
    await ask("Nome da escola", "SCHOOL_NAME"),
    await ask("CNPJ", "SCHOOL_CNPJ"),
    await ask("E-mail da escola", "SCHOOL_EMAIL"),
    await ask("Telefone da escola", "SCHOOL_PHONE"),
    await ask("Endereço da escola", "SCHOOL_ADDRESS"),
  );
  await assertValid(dto);
  const school = await new SchoolModel().create({
    ...dto,
    state: true,
    created: new Date(),
  });
  if (!school?.id) throw new Error("Não foi possível criar a escola");
  return school.id;
}

async function createAdmin() {
  const userModel = new UserModel();
  if (await userModel.hasActiveAdmin()) {
    throw new Error("Já existe um admin ativo. Crie novos usuários pela API.");
  }

  const schoolId = await getSchoolId();
  console.log("Dados do admin:");
  const dto = new CreateUserDto(
    schoolId,
    await ask("Nome completo", "ADMIN_NAME"),
    await ask("CPF", "ADMIN_CPF"),
    (await ask(
      "Data de nascimento (AAAA-MM-DD)",
      "ADMIN_BIRTH_DATE",
    )) as unknown as Date,
    Role.ADMIN,
    await ask("E-mail", "ADMIN_EMAIL"),
    await ask("Telefone", "ADMIN_PHONE"),
    await ask("Endereço", "ADMIN_ADDRESS"),
    await ask("Senha (mínimo de 6 caracteres)", "ADMIN_PASSWORD"),
  );
  await assertValid(dto);
  const admin = await userModel.create({
    ...dto,
    password: hashPassword(dto.password),
    state: true,
    created: new Date(),
  });
  console.log(`Admin criado: ${admin?.email} (id ${admin?.id})`);
}

createAdmin()
  .catch((error) => {
    console.error("Erro ao criar o admin:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    terminal.close();
    await Database.pool.end();
  });
