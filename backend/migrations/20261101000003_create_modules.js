exports.up = (knex) =>
  knex.schema.createTable('modules', (t) => {
    t.increments('id');
    t.integer('course_id').unsigned().notNullable().references('id').inTable('courses').onDelete('CASCADE');
    t.integer('user_id').unsigned().notNullable().references('id').inTable('users').onDelete('RESTRICT');
    t.string('title', 160).notNullable();
    t.text('description');
    t.timestamps(true, true);
    t.index('course_id');
    t.index('user_id');
  });

exports.down = (knex) => knex.schema.dropTableIfExists('modules');
