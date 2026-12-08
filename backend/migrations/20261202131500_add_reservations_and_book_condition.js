exports.up = async function (knex) {
  await knex.schema.alterTable('books', (t) => {
    t.enum('status_kondisi', ['baik', 'hilang', 'rusak']).notNullable().defaultTo('baik');
  });

  await knex.schema.createTable('reservations', (t) => {
    t.increments('id').primary();
    t.integer('user_id').unsigned().notNullable()
      .references('id').inTable('users').onDelete('CASCADE');
    t.integer('book_id').unsigned().notNullable()
      .references('id').inTable('books').onDelete('CASCADE');
    t.enum('status', ['menunggu', 'siap_diambil', 'dibatalkan', 'selesai']).notNullable().defaultTo('menunggu');
    t.timestamps(true, true);
    t.index(['book_id', 'status']);
    t.index(['user_id', 'status']);
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('reservations');
  await knex.schema.alterTable('books', (t) => {
    t.dropColumn('status_kondisi');
  });
};
