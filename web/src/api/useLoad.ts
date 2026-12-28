import { useCallback, useEffect, useState } from "react";

type Result<T> =
  | { status: "ready"; data: T }
  | { status: "error"; error: unknown };

export type Load<T> = { status: "loading" } | Result<T>;

// Busca dados ao abrir a tela e sempre que `load` mudar. Quem chama deve passar
// uma função estável, com useCallback ou definida fora do componente.
export function useLoad<T>(load: () => Promise<T>) {
  const [result, setResult] = useState<{
    load: () => Promise<T>;
    value: Result<T>;
  } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    load().then(
      (data) => {
        if (!ignore) setResult({ load, value: { status: "ready", data } });
      },
      (error: unknown) => {
        if (!ignore) setResult({ load, value: { status: "error", error } });
      },
    );
    return () => {
      ignore = true;
    };
  }, [load, attempt]);

  // Mantém os dados na tela enquanto busca de novo, a não ser depois de um erro
  const reload = useCallback(() => {
    setResult((current) =>
      current?.value.status === "error" ? null : current,
    );
    setAttempt((current) => current + 1);
  }, []);

  const state: Load<T> =
    result?.load === load ? result.value : { status: "loading" };
  return { state, reload };
}
