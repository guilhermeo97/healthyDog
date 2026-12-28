import Database from "../database";

export async function up() {
  await Database.query(
    `ALTER TABLE users MODIFY type_acess enum('admin','guide_dog_user','volunteer_user','school_user') NOT NULL;`,
  );
}

export async function down() {
  await Database.query(
    `ALTER TABLE users MODIFY type_acess enum('admin','instructor','guide_dog_user','volunteer_user','school_user') NOT NULL;`,
  );
}
