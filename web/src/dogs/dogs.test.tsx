import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { App } from "../App";
import type { Role } from "../api/types";

const dog = {
  id: 1,
  schoolId: 1,
  userId: null as number | null,
  name: "Thor",
  gender: "M",
  breed: "Labrador",
  birthDate: "2022-03-10T00:00:00.000Z",
  deathDate: null,
  retirementDate: "2026-06-01T00:00:00.000Z",
  weight: "28.50",
  state: true,
};

function medication(id: number, guideDogId: number, expirationDate: string) {
  return {
    id,
    guideDogId,
    userId: 1,
    manufacturer: `Fabricante ${id}`,
    applicationDate: `2025-01-0${id}T00:00:00.000Z`,
    expirationDate: `${expirationDate}T00:00:00.000Z`,
    isMandatory: 1,
    veterinarianCrmv: "123",
    veterinarianName: "Eva",
    medicationType: "VACCINE",
    name: null as string | null,
  };
}

let role: Role;
let medications: ReturnType<typeof medication>[];
let requests: { method: string; path: string; body: unknown }[];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 28, 12) });
  role = "school_user";
  requests = [];
  medications = [
    medication(1, 1, "2026-12-27"),
    medication(2, 1, "2027-01-27"),
    medication(3, 1, "2027-01-28"),
    medication(4, 2, "2026-12-01"),
  ];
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
        if (method === "DELETE") {
          medications = medications.filter(
            ({ id }) => path !== `/medication/${id}`,
          );
          return new Response(null, { status: 204 });
        }
        return Response.json({ ...dog, ...body });
      }
      const responses: Record<string, unknown> = {
        "/me": { id: 5, school: 1, fullName: "Bruno", acessType: role },
        "/guidedog/all/1": [dog],
        "/guidedog/all/0": [{ ...dog, id: 2, name: "Mel", state: false }],
        "/guidedog/1": dog,
        "/medication/all": medications,
        "/medication/1": medications[0],
        "/medication/4": medications[3],
        "/medical-consultation/all": [],
        "/school/all/1": [{ id: 1, name: "Escola" }],
        "/school/1": { id: 1, name: "Escola" },
        "/user/all/1": [],
      };
      return Response.json(responses[path] ?? []);
    }),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function open(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

const section = (name: string) =>
  within(screen.getByRole("heading", { name }).closest("section")!);

it("lista os cães pela situação escolhida", async () => {
  open("/caes");
  await screen.findByRole("link", { name: "Thor" });
  await userEvent.click(screen.getByRole("link", { name: "Inativos" }));
  await screen.findByRole("link", { name: "Mel" });
  expect(screen.queryByRole("link", { name: "Thor" })).toBeNull();
});

it("mostra só os medicamentos do cão e os vencimentos próximos", async () => {
  open("/caes/1");
  await screen.findByRole("heading", { name: "Thor" });
  expect(section("Medicamentos").getAllByRole("listitem")).toHaveLength(3);
  const expiring = section("Vencimentos").getAllByRole("listitem");
  expect(expiring).toHaveLength(2);
  expect(expiring[0]!.textContent).toMatch(/Fabricante 1.*Venceu ontem/);
  expect(expiring[0]!.textContent).toMatch(/mais recente.*Fabricante 3/);
  expect(expiring[1]!.textContent).toMatch(/Fabricante 2.*Vence em 30 dias/);
});

it("para de avisar quando o mesmo medicamento foi aplicado de novo", async () => {
  medications[0]!.name = "V-10";
  medications[1]!.name = "Antirrábica";
  medications[2]!.name = "v10";
  open("/caes/1");
  await screen.findByRole("heading", { name: "Thor" });
  const expiring = section("Vencimentos").getAllByRole("listitem");
  expect(expiring).toHaveLength(1);
  // Outra vacina mais recente não renova esta, nem vira sugestão
  expect(expiring[0]!.textContent).toMatch(/Vacina Antirrábica/);
  expect(expiring[0]!.textContent).not.toMatch(/mais recente/);
  expect(section("Medicamentos").getByText(/Nova aplicação em/).textContent).toBe(
    "Nova aplicação em 03/01/2025",
  );
});

it("só exclui depois de confirmar", async () => {
  open("/caes/1");
  const name = /^Excluir Vacina Fabricante 1/;
  await userEvent.click(await screen.findByRole("button", { name }));
  await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
  expect(requests).toEqual([]);

  await userEvent.click(screen.getByRole("button", { name }));
  await userEvent.click(
    screen.getByRole("button", { name: "Excluir medicamento" }),
  );
  await screen.findByText("Medicamento excluído.");
  expect(requests).toMatchObject([{ method: "DELETE", path: "/medication/1" }]);
  await vi.waitFor(() =>
    expect(screen.queryByRole("button", { name })).toBeNull(),
  );
});

it("voluntário registra saúde, mas não exclui nem edita o cão", async () => {
  role = "volunteer_user";
  open("/caes/1");
  await screen.findByRole("link", { name: "Registrar medicamento" });
  expect(screen.queryByRole("button", { name: /^Excluir/ })).toBeNull();
  expect(screen.queryByRole("link", { name: "Editar cadastro" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Inativar" })).toBeNull();
});

it("na edição, envia só o que mudou e não deixa apagar data salva", async () => {
  open("/caes/1/editar");
  const weight = await screen.findByLabelText<HTMLInputElement>("Peso em kg");
  expect(weight.value).toBe("28.5");
  expect(
    screen.getByLabelText<HTMLInputElement>("Data de aposentadoria").required,
  ).toBe(true);
  await userEvent.clear(weight);
  await userEvent.type(weight, "30.25");
  await userEvent.click(
    screen.getByRole("button", { name: "Salvar alterações" }),
  );
  await screen.findByText("Alterações salvas.");
  expect(requests).toEqual([
    { method: "PATCH", path: "/guidedog/1", body: { weight: 30.25 } },
  ]);
});

it("não abre o medicamento de um cão no endereço de outro", async () => {
  open("/caes/1/medicamentos/4/editar");
  await screen.findByRole("heading", { name: "Página não encontrada" });
});
