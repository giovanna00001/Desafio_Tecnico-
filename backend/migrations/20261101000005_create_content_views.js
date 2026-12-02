// Extra table: many-to-many between users and contents (who watched which lesson).
exports.up = (knex) =>
  knex.schema.createTable('content_views', (t) => {
    t.increments('id');
    t.integer('user_id').unsigned().notNullable().references('id').inTable('users').onDelete('CASCADE');
    t.integer('content_id').unsigned().notNullable().references('id').inTable('contents').onDelete('CASCADE');
    t.timestamp('watched_at').notNullable().defaultTo(knex.fn.now());
    t.unique(['user_id', 'content_id']);
    t.index('content_id');
  });

exports.down = (knex) => knex.schema.dropTableIfExists('content_views');
