import { afterEach, describe, expect, it, vi } from "vitest";
import { api, setUnauthorizedHandler } from "./client";

function respond(status: number, body?: string) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(body ?? null, { status })),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  setUnauthorizedHandler(() => {});
});

describe("erros", () => {
  it.each([
    [400, '{"errors":["A","B"]}', ["A", "B"]],
    [404, '{"message":"User not found"}', ["User not found"]],
    [500, '{"mensagem":"Erro interno"}', ["Erro interno"]],
    [404, "<html>Cannot GET</html>", [expect.stringContaining("404")]],
    [500, "", [expect.stringContaining("API está rodando")]],
  ])("unifica %i %s", async (status, body, messages) => {
    respond(status, body);
    await expect(api.get("/x")).rejects.toMatchObject({ status, messages });
  });

  it("usa status 0 quando não há resposta", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError()));
    await expect(api.get("/x")).rejects.toMatchObject({ status: 0 });
  });

  it("avisa sobre 401, e só sobre 401", async () => {
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    respond(403, "{}");
    await expect(api.get("/x")).rejects.toThrow();
    expect(handler).not.toHaveBeenCalled();
    respond(401, "{}");
    await expect(api.get("/x")).rejects.toThrow();
    expect(handler).toHaveBeenCalledOnce();
  });
});

describe("respostas com sucesso", () => {
  it("trata [] como não encontrado na busca por id", async () => {
    respond(200, "[]");
    await expect(api.getById("/guidedog", 9)).rejects.toMatchObject({
      status: 404,
    });
  });

  it("mantém [] como lista vazia nas listagens", async () => {
    respond(200, "[]");
    await expect(api.get("/medication/all")).resolves.toEqual([]);
  });

  it("aceita 204 sem corpo", async () => {
    respond(204);
    await expect(api.delete("/guidedog/1")).resolves.toBeUndefined();
  });
});
