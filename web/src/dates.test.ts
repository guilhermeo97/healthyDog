import { expect, it } from "vitest";
import { daysBetween, formatAge, formatDay, toDay } from "./dates";

it("mantém o dia da API, seja o servidor em UTC ou no Brasil", () => {
  expect(toDay("2026-05-10T00:00:00.000Z")).toBe("2026-05-10");
  expect(toDay("2026-05-10T03:00:00.000Z")).toBe("2026-05-10");
  expect(formatDay("2026-05-10")).toBe("10/05/2026");
});

it("conta dias entre meses", () => {
  expect(daysBetween("2026-12-28", "2027-01-02")).toBe(5);
  expect(daysBetween("2026-03-01", "2026-02-28")).toBe(-1);
});

it.each([
  ["2026-12-20", "menos de 1 mês"],
  ["2026-11-28", "1 mês"],
  ["2025-12-29", "11 meses"],
  ["2025-12-28", "1 ano"],
  ["2020-12-29", "5 anos"],
])("idade de quem nasceu em %s", (birth, age) => {
  expect(formatAge(birth, "2026-12-28")).toBe(age);
});
