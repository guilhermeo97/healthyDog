import { useRef, useState, type SubmitEvent } from "react";
import { Navigate, useLocation, type Location } from "react-router";
import { ApiError } from "../api/client";
import { useAuth } from "../auth/auth-context";

function loginErrorMessages(error: unknown): string[] {
  if (!(error instanceof ApiError)) {
    return ["Não foi possível entrar. Tente de novo."];
  }
  // A API responde em inglês e diferencia e-mail inexistente de senha errada.
  // Juntamos os dois para não revelar quais e-mails têm cadastro.
  if (error.message === "User not found" || error.message === "Invalid password") {
    return ["E-mail ou senha incorretos."];
  }
  if (error.status === 403) {
    return ["Seu cadastro está desativado. Fale com a sua escola."];
  }
  return error.messages;
}

export function LoginPage() {
  const { session, signIn } = useAuth();
  const location = useLocation();
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const passwordRef = useRef<HTMLInputElement>(null);

  if (session.status === "user") {
    const from = (location.state as { from?: Location } | null)?.from;
    return <Navigate to={from ?? "/"} replace />;
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const form = new FormData(event.currentTarget);
    setErrors([]);
    setSubmitting(true);
    try {
      await signIn(
        String(form.get("email")).trim(),
        String(form.get("password")),
      );
    } catch (error) {
      setErrors(loginErrorMessages(error));
      setSubmitting(false);
      passwordRef.current?.select();
    }
  }

  const expired = session.status === "guest" && session.reason === "expired";

  return (
    <div className="login">
      <title>Entrar | HealthyDog</title>
      <div className="login-brand">
        <p className="brand">HealthyDog</p>
        <p className="login-tagline">
          Vacinas, medicações e consultas do cão-guia em um só lugar.
        </p>
      </div>
      <main className="login-main">
        <form className="login-form" onSubmit={handleSubmit}>
          <h1>Entrar</h1>
          {expired && errors.length === 0 && (
            <p className="message" role="status">
              Sua sessão expirou. Entre de novo para continuar.
            </p>
          )}
          {errors.length > 0 && (
            <div className="message message-error" role="alert">
              {errors.map((message) => (
                <p key={message}>{message}</p>
              ))}
            </div>
          )}
          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
          />
          <label htmlFor="password">Senha</label>
          <input
            ref={passwordRef}
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
          <button type="submit" className="button" aria-disabled={submitting}>
            {submitting ? "Entrando…" : "Entrar"}
          </button>
        </form>
      </main>
    </div>
  );
}
