export function text(data: FormData, name: string): string {
  return String(data.get(name) ?? "").trim();
}

export function optionalText(data: FormData, name: string): string | null {
  return text(data, name) || null;
}

// Só o que mudou, para o PATCH não regravar o resto do registro
export function changes<T extends object>(before: T, after: Partial<T>) {
  return Object.fromEntries(
    Object.entries(after).filter(
      ([key, value]) => value !== before[key as keyof T],
    ),
  ) as Partial<T>;
}
