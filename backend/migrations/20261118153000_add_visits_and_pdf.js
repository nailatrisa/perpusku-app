exports.up = async function (knex) {
  await knex.schema.createTable('visits', (table) => {
    table.increments('id').primary();
    table.integer('user_id').unsigned().notNullable()
      .references('id').inTable('users').onDelete('CASCADE');
    table.timestamp('check_in').notNullable().defaultTo(knex.fn.now());
    table.timestamp('check_out').nullable();
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());
    table.index(['user_id', 'check_in']);
  });

  await knex.schema.alterTable('books', (table) => {
    table.string('file_pdf').nullable();
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('visits');
  if (await knex.schema.hasColumn('books', 'file_pdf')) {
    await knex.schema.alterTable('books', (table) => {
      table.dropColumn('file_pdf');
    });
  }
};
