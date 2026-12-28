import Database from "../database";

export async function up() {
  await Database.query(
    `ALTER TABLE users MODIFY type_acess enum('admin','instructor','guide_dog_user','volunteer_user','school_user') NOT NULL;`,
  );
}

// Falha se ainda houver usuários com um perfil que não existia antes
export async function down() {
  await Database.query(
    `ALTER TABLE users MODIFY type_acess enum('admin','instructor','guide_dog_user') NOT NULL;`,
  );
}
