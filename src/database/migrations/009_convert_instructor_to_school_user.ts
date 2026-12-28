import Database from "../database";

export async function up() {
  await Database.query(
    `UPDATE users SET type_acess = 'school_user' WHERE type_acess = 'instructor';`,
  );
}

export async function down() {
  await Database.query(
    `UPDATE users SET type_acess = 'instructor' WHERE type_acess = 'school_user';`,
  );
}
