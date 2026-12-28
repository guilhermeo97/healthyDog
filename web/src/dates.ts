// Datas sem hora circulam no front-end como "AAAA-MM-DD".

// A API manda colunas DATE como meia-noite no fuso dela, em ISO. Para um servidor
// em UTC ou no Brasil, o dia certo é o do texto. Converter para o fuso do
// navegador mostraria o dia anterior quando o servidor está em UTC.
export function toDay(iso: string): string;
export function toDay(iso: string | null): string | null;
export function toDay(iso: string | null) {
  return iso && iso.slice(0, 10);
}

export function formatDay(day: string): string {
  return day.split("-").reverse().join("/");
}

export function today(): string {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function daysBetween(from: string, to: string): number {
  return (Date.parse(to) - Date.parse(from)) / 86_400_000;
}

export function formatAge(birth: string, at: string): string {
  const [birthYear = 0, birthMonth = 0, birthDay = 0] = birth.split("-").map(Number);
  const [year = 0, month = 0, day = 0] = at.split("-").map(Number);
  const months =
    (year - birthYear) * 12 + month - birthMonth - (day < birthDay ? 1 : 0);
  if (months < 1) return "menos de 1 mês";
  if (months < 12) return months === 1 ? "1 mês" : `${months} meses`;
  const years = Math.floor(months / 12);
  return years === 1 ? "1 ano" : `${years} anos`;
}
