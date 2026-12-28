import {
  useId,
  useState,
  type ComponentProps,
  type ReactNode,
  type SubmitEvent,
} from "react";
import { Link } from "react-router";
import { errorMessages } from "../api/errorMessages";
import { ErrorMessage } from "./Loading";

type FormProps = {
  // Deve sair da tela quando der certo
  onSubmit: (data: FormData) => Promise<void>;
  submitLabel: string;
  cancelTo: string;
  children: ReactNode;
};

export function Form({ onSubmit, submitLabel, cancelTo, children }: FormProps) {
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setErrors([]);
    setSubmitting(true);
    try {
      await onSubmit(new FormData(event.currentTarget));
    } catch (error) {
      setErrors(errorMessages(error));
      setSubmitting(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      {children}
      <ErrorMessage messages={errors} />
      <div className="actions">
        <button type="submit" className="button" aria-disabled={submitting}>
          {submitting ? "Salvando…" : submitLabel}
        </button>
        <Link to={cancelTo} className="button-quiet">
          Cancelar
        </Link>
      </div>
    </form>
  );
}

type FieldProps = { label: string; hint?: string };

function Field({
  label,
  hint,
  required,
  children,
}: FieldProps & {
  required: boolean | undefined;
  children: (ids: { id: string; "aria-describedby"?: string }) => ReactNode;
}) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {!required && <span className="optional"> (opcional)</span>}
      </label>
      {children({ id, ...(hint && { "aria-describedby": `${id}-hint` }) })}
      {hint && (
        <p className="hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
    </div>
  );
}

export function TextField({
  label,
  hint,
  ...input
}: FieldProps & ComponentProps<"input">) {
  return (
    <Field label={label} hint={hint} required={input.required}>
      {(ids) => (
        <input
          // Sem isto, um campo obrigatório aceitaria só espaços
          {...(input.required &&
            !input.type && {
              pattern: ".*\\S.*",
              title: "Preencha este campo.",
            })}
          {...input}
          {...ids}
        />
      )}
    </Field>
  );
}

const KEEP_FILLED =
  "Você pode trocar a data, mas não deixar o campo vazio depois de salvo.";

// O PATCH da API ignora null, então uma data opcional já salva não pode ser
// apagada. O campo passa a ser obrigatório para não fingir que apagou.
export function OptionalDateField({
  saved,
  ...props
}: FieldProps & ComponentProps<"input"> & { saved: string | null | undefined }) {
  return (
    <TextField
      {...props}
      type="date"
      defaultValue={saved ?? ""}
      required={Boolean(saved)}
      hint={saved ? KEEP_FILLED : props.hint}
    />
  );
}

export function SelectField({
  label,
  hint,
  ...select
}: FieldProps & ComponentProps<"select">) {
  return (
    <Field label={label} hint={hint} required={select.required}>
      {(ids) => <select {...select} {...ids} />}
    </Field>
  );
}

export function TextAreaField({
  label,
  hint,
  ...textarea
}: FieldProps & ComponentProps<"textarea">) {
  return (
    <Field label={label} hint={hint} required={textarea.required}>
      {(ids) => <textarea rows={5} {...textarea} {...ids} />}
    </Field>
  );
}
