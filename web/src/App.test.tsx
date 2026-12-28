import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { api } from "./api/client";
import { App } from "./App";

const user = {
  id: 1,
  fullName: "Ana Souza",
  acessType: "admin",
  email: "ana@example.com",
};

// API de mentira, com a sessão guardada como o cookie faria
let loggedIn: boolean;
let offline: boolean;

beforeEach(() => {
  loggedIn = false;
  offline = false;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      if (offline) return new Response("", { status: 500 });
      if (url === "/api/login") {
        const { password } = JSON.parse(init.body as string);
        if (password !== "segredo") {
          return Response.json({ message: "Invalid password" }, { status: 401 });
        }
        loggedIn = true;
        return Response.json({ message: "Login successful" });
      }
      if (url === "/api/logout") {
        loggedIn = false;
        return new Response(null, { status: 204 });
      }
      if (loggedIn && url.startsWith("/api/guidedog/all/")) {
        return Response.json([]);
      }
      return loggedIn
        ? Response.json(user)
        : Response.json({ message: "Invalid or expired token" }, { status: 401 });
    }),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function Path() {
  return <output data-testid="path">{useLocation().pathname}</output>;
}

function open(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <Path />
    </MemoryRouter>,
  );
}

const path = () => screen.getByTestId("path").textContent;

async function logIn(password: string) {
  await userEvent.type(await screen.findByLabelText("E-mail"), user.email);
  await userEvent.type(screen.getByLabelText("Senha"), password);
  await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
}

it("leva ao login e volta para a página pedida", async () => {
  open("/caes");
  await screen.findByRole("heading", { name: "Entrar" });
  expect(path()).toBe("/login");
  await logIn("segredo");
  await screen.findByText("Ana Souza");
  expect(path()).toBe("/caes");
});

it("mostra o erro de senha sem falar em sessão expirada", async () => {
  open("/login");
  await logIn("errada");
  expect((await screen.findByRole("alert")).textContent).toBe(
    "E-mail ou senha incorretos.",
  );
  expect(screen.queryByText(/expirou/)).toBeNull();
});

it("pula o login quando já há sessão", async () => {
  loggedIn = true;
  open("/login");
  await screen.findByRole("heading", { name: "Olá, Ana Souza" });
  expect(path()).toBe("/");
});

it("volta ao login com aviso quando a sessão expira", async () => {
  loggedIn = true;
  open("/");
  await screen.findByRole("heading", { name: "Olá, Ana Souza" });
  loggedIn = false;
  await api.get("/school/all/1").catch(() => {});
  await screen.findByText(/Sua sessão expirou/);
  expect(path()).toBe("/login");
});

it("sai e, no próximo login, começa do início", async () => {
  loggedIn = true;
  open("/caes");
  await userEvent.click(await screen.findByRole("button", { name: "Sair" }));
  await logIn("segredo");
  await screen.findByRole("heading", { name: "Olá, Ana Souza" });
  expect(path()).toBe("/");
});

it("com a API fora do ar, oferece tentar de novo em vez do login", async () => {
  offline = true;
  open("/");
  const retry = await screen.findByRole("button", { name: "Tentar de novo" });
  offline = false;
  loggedIn = true;
  await userEvent.click(retry);
  await screen.findByRole("heading", { name: "Olá, Ana Souza" });
});
