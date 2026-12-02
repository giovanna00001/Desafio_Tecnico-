exports.up = (knex) =>
  knex.schema.createTable('contents', (t) => {
    t.increments('id');
    t.integer('module_id').unsigned().notNullable().references('id').inTable('modules').onDelete('CASCADE');
    t.string('title', 160).notNullable();
    t.text('content').notNullable();
    t.timestamps(true, true);
    t.index('module_id');
  });

exports.down = (knex) => knex.schema.dropTableIfExists('contents');
