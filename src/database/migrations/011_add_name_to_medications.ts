import Database from "../database";

// Opcional, porque os registros anteriores não têm nome
export async function up() {
  await Database.query(
    `ALTER TABLE medications ADD COLUMN name varchar(100) NULL AFTER user_id;`,
  );
}

export async function down() {
  await Database.query(`ALTER TABLE medications DROP COLUMN name;`);
}
