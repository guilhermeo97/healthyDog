import { useSearchParams } from "react-router";
import type { Status } from "../api/types";

export const statusOptions: { slug: string; status: Status }[] = [
  { slug: "ativos", status: 1 },
  { slug: "inativos", status: 0 },
  { slug: "todos", status: 3 },
];

// A situação escolhida fica no endereço, em ?situacao=
export function useStatusFilter(): Status {
  const [params] = useSearchParams();
  return (
    statusOptions.find(({ slug }) => slug === params.get("situacao"))?.status ?? 1
  );
}
