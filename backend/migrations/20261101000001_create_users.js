exports.up = async (knex) => {
  await knex.schema.createTable('users', (t) => {
    t.increments('id');
    t.string('name', 120).notNullable();
    t.string('email', 160).notNullable().unique();
    t.string('status', 20).notNullable().defaultTo('active');
    t.timestamps(true, true); // created_at, updated_at
  });
  await knex.raw(
    "ALTER TABLE users ADD CONSTRAINT users_status_check CHECK (status IN ('active','inactive'))"
  );
};

exports.down = (knex) => knex.schema.dropTableIfExists('users');
