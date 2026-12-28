import type { ReactNode } from "react";
import { ApiError } from "../api/client";
import { errorMessages } from "../api/errorMessages";
import type { Load } from "../api/useLoad";
import { NotFoundPage } from "../pages/NotFoundPage";

type Props<T> = {
  state: Load<T>;
  onRetry: () => void;
  children: (data: T) => ReactNode;
};

export function Loading<T>({ state, onRetry, children }: Props<T>) {
  if (state.status === "loading") return <p role="status">Carregando…</p>;
  if (state.status === "ready") return children(state.data);

  const { error } = state;
  // A API responde 400 quando o id do endereço não é um número
  if (error instanceof ApiError && [400, 404].includes(error.status)) {
    return <NotFoundPage />;
  }
  return (
    <>
      <ErrorMessage messages={errorMessages(error)} />
      <button type="button" className="button" onClick={onRetry}>
        Tentar de novo
      </button>
    </>
  );
}

export function ErrorMessage({ messages }: { messages: string[] }) {
  if (messages.length === 0) return null;
  return (
    <div className="message message-error" role="alert">
      {messages.map((message) => (
        <p key={message}>{message}</p>
      ))}
    </div>
  );
}
