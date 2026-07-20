import bcrypt from "bcrypt";

export function hashPassword(password: string): string {
  const saltRounds = bcrypt.genSaltSync(10);
  const hash = bcrypt.hashSync(password, saltRounds);
  return hash;
}

export function comparePassword(password: string, hash: string): boolean {
  const match = bcrypt.compareSync(password, hash);
  return match;
}
