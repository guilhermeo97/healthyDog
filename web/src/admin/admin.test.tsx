import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { App } from "../App";
import type { Role } from "../api/types";

const school = {
  id: 1,
  name: "Escola Amigo",
  cnpj: "11.222.333/0001-81",
  email: "a@escola.com",
  phone: "1133334444",
  address: "Rua A, 100",
  state: true,
};

function person(id: number, fullName: string, acessType: Role, schoolId = 1) {
  return {
    id,
    school: schoolId,
    fullName,
    cpf: "111.444.777-35",
    birthDate: "1990-05-10T03:00:00.000Z",
    acessType,
    email: `${id}@example.com`,
    phone: "11999990000",
    address: "Rua B, 20",
    guideDog: null,
    state: true,
  };
}

const dog = {
  id: 1,
  schoolId: 1,
  userId: 3,
  name: "Thor",
  gender: "M",
  breed: "Labrador",
  birthDate: "2022-03-10T00:00:00.000Z",
  deathDate: null,
  retirementDate: null,
  weight: "28.50",
  state: true,
};

let role: Role;
let failure: Response | null;
let requests: { method: string; path: string; body: unknown }[];

beforeEach(() => {
  role = "admin";
  failure = null;
  requests = [];
  vi.stubGlobal("scrollTo", vi.fn());
  // O jsdom não abre <dialog>
  HTMLDialogElement.prototype.showModal ??= function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function () {
    this.open = false;
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      const path = url.replace("/api", "");
      const method = init.method!;
      if (method !== "GET") {
        const body = init.body ? JSON.parse(init.body as string) : undefined;
        requests.push({ method, path, body });
        if (failure) return failure;
        return method === "DELETE"
          ? new Response(null, { status: 204 })
          : Response.json({});
      }
      const users = [
        person(2, "Ana", "admin"),
        person(5, "Bruno", role),
        person(3, "Carla", "volunteer_user"),
        person(4, "Davi", "guide_dog_user", 2),
      ];
      const transfer = {
        id: 1,
        guideDogId: 1,
        userId: 3,
        startDate: "2026-01-10T03:00:00.000Z",
        endDate: null,
        transferReason: "Socialização",
      };
      const responses: Record<string, unknown> = {
        "/me": users[1],
        "/school/all/1": [school],
        "/school/all/0": [{ ...school, id: 2, name: "Antiga", state: false }],
        "/school/all/3": [school],
        "/school/1": school,
        "/user/all/1": users,
        "/user/all/3": users,
        "/user/3": users[2],
        "/user/5": users[1],
        "/guidedog/all/3": [dog],
        "/guide-dog-transfers/all": [transfer],
        "/guide-dog-transfers/1": transfer,
      };
      return Response.json(responses[path] ?? []);
    }),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function open(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

const field = (name: string | RegExp) =>
  screen.findByLabelText<HTMLInputElement>(name);
const click = async (name: string) =>
  userEvent.click(await screen.findByRole("button", { name }));

it("inativa a escola só depois de confirmar", async () => {
  open("/escolas");
  await click("Inativar Escola Amigo");
  expect(requests).toEqual([]);
  await click("Inativar");
  await screen.findByText("Cadastro inativado: Escola Amigo.");
  expect(requests).toMatchObject([{ method: "DELETE", path: "/school/1" }]);
});

it("reativa a escola e continua no filtro de inativas", async () => {
  open("/escolas?situacao=inativos");
  await click("Reativar Antiga");
  await click("Reativar");
  await screen.findByText("Cadastro reativado: Antiga.");
  expect(requests).toEqual([
    { method: "PATCH", path: "/school/2", body: { state: true } },
  ]);
  expect(
    screen.getByRole("link", { name: "Inativas" }).getAttribute("aria-current"),
  ).toBe("true");
});

it("a escola edita os próprios dados, mas não cadastra nem inativa", async () => {
  role = "school_user";
  open("/escolas");
  await screen.findByRole("link", { name: "Editar Escola Amigo" });
  expect(screen.queryByRole("button", { name: /^Inativar/ })).toBeNull();
  expect(screen.queryByRole("link", { name: "Cadastrar escola" })).toBeNull();
  cleanup();
  open("/escolas/nova");
  await screen.findByRole("heading", { name: "Sem permissão" });
});

it.each(["/escolas", "/usuarios", "/transferencias"])(
  "voluntário não abre %s",
  async (path) => {
    role = "volunteer_user";
    open(path);
    await screen.findByRole("heading", { name: "Sem permissão" });
    expect(screen.queryByRole("link", { name: "Usuários" })).toBeNull();
  },
);

it("na edição da escola, a pontuação do CNPJ não conta como mudança", async () => {
  open("/escolas/1/editar");
  const cnpj = await field("CNPJ");
  await userEvent.clear(cnpj);
  await userEvent.type(cnpj, "11222333000181");
  const phone = await field("Telefone com DDD");
  await userEvent.clear(phone);
  await userEvent.type(phone, "1155556666");
  await click("Salvar alterações");
  await screen.findByText("Alterações salvas.");
  expect(requests[0]!.body).toEqual({ phone: "1155556666" });
});

it("explica CPF repetido em português", async () => {
  failure = Response.json(
    { mensagem: "Duplicate entry '111' for key 'users.cpf'" },
    { status: 500 },
  );
  open("/usuarios/3/editar");
  await field("CPF");
  await click("Salvar alterações");
  expect((await screen.findByRole("alert")).textContent).toBe(
    "Já existe um usuário com este CPF.",
  );
});

it("só envia a senha quando alguém digita uma nova, sem cortar espaços", async () => {
  open("/usuarios/3/editar");
  await field(/^Nova senha/);
  await click("Salvar alterações");
  await screen.findByText("Alterações salvas.");
  expect(requests[0]!.body).toEqual({});
  cleanup();
  open("/usuarios/3/editar");
  await userEvent.type(await field(/^Nova senha/), " nova senha ");
  await click("Salvar alterações");
  await screen.findByText("Alterações salvas.");
  expect(requests[1]!.body).toEqual({ password: " nova senha " });
});

it("a escola não mexe em administradores nem cria um", async () => {
  role = "school_user";
  open("/usuarios");
  await screen.findByRole("link", { name: "Editar Carla" });
  expect(screen.queryByRole("link", { name: "Editar Ana" })).toBeNull();
  cleanup();
  open("/usuarios/novo");
  const options = within(await screen.findByLabelText("Perfil de acesso"));
  expect(options.queryByRole("option", { name: "Administração" })).toBeNull();
  expect(screen.queryByLabelText("Escola")).toBeNull();
});

it("ninguém se inativa nem troca o próprio perfil", async () => {
  open("/usuarios");
  await screen.findByRole("link", { name: "Editar Bruno" });
  expect(screen.queryByRole("button", { name: "Inativar Bruno" })).toBeNull();
  cleanup();
  open("/usuarios/5/editar");
  await field("CPF");
  expect(screen.queryByLabelText("Perfil de acesso")).toBeNull();
});

it("registra transferência só para pessoas da escola do cão", async () => {
  open("/transferencias/nova");
  await userEvent.selectOptions(await field("Cão"), "Thor");
  const to = await field("Para quem o cão vai");
  expect(within(to).queryByRole("option", { name: "Davi" })).toBeNull();
  await userEvent.selectOptions(to, "Carla");
  await userEvent.type(await field("Data de início"), "2026-12-20");
  await userEvent.type(await field("Motivo"), "Treinamento");
  await click("Registrar transferência");
  await screen.findByText("Transferência registrada.");
  expect(requests[0]).toEqual({
    method: "POST",
    path: "/guide-dog-transfers",
    body: {
      guideDogId: 1,
      userId: 3,
      startDate: "2026-12-20",
      endDate: null,
      transferReason: "Treinamento",
    },
  });
});

it("exclui a transferência só depois de confirmar", async () => {
  open("/transferencias");
  await click("Excluir transferência de Thor para Carla, de 10/01/2026");
  expect(requests).toEqual([]);
  await click("Excluir transferência");
  await screen.findByText("Transferência excluída.");
  expect(requests).toMatchObject([
    { method: "DELETE", path: "/guide-dog-transfers/1" },
  ]);
});
