exports.up = (knex) =>
  knex.schema.createTable('courses', (t) => {
    t.increments('id');
    t.string('code', 40).notNullable().unique();
    t.string('title', 160).notNullable();
    t.text('description');
    t.integer('user_id').unsigned().notNullable().references('id').inTable('users').onDelete('RESTRICT');
    t.timestamps(true, true);
    t.index('user_id');
  });

exports.down = (knex) => knex.schema.dropTableIfExists('courses');
