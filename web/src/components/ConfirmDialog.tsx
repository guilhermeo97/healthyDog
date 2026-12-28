import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { errorMessages } from "../api/errorMessages";
import { ErrorMessage } from "./Loading";

type Props = {
  title: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
  children: ReactNode;
};

// Abre ao ser montado; quem usa desmonta em onClose
export function ConfirmDialog({
  title,
  confirmLabel,
  onConfirm,
  onClose,
  children,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [errors, setErrors] = useState<string[]>([]);
  const [working, setWorking] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  async function handleConfirm() {
    if (working) return;
    setErrors([]);
    setWorking(true);
    try {
      await onConfirm();
    } catch (error) {
      setErrors(errorMessages(error));
      setWorking(false);
    }
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!working) onClose();
      }}
    >
      <h2 id={titleId}>{title}</h2>
      {children}
      <ErrorMessage messages={errors} />
      <div className="actions">
        {/* Primeiro na ordem, para receber o foco ao abrir */}
        <button
          type="button"
          className="button-quiet"
          onClick={onClose}
          disabled={working}
        >
          Cancelar
        </button>
        <button
          type="button"
          className="button button-danger"
          onClick={handleConfirm}
          aria-disabled={working}
        >
          {working ? "Aguarde…" : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
