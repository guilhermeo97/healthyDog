import { useLocation, useNavigate } from "react-router";

// Mostra um aviso sem sair da lista nem perder o filtro
export function useListNotice() {
  const navigate = useNavigate();
  const { search } = useLocation();
  return (notice: string) =>
    navigate({ search }, { replace: true, state: { notice } });
}
