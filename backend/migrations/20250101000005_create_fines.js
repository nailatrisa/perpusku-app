exports.up = async function (knex) {
  await knex.schema.createTable('fines', (t) => {
    t.increments('id').primary();
    t.integer('loan_id').unsigned().notNullable()
      .references('id').inTable('loans').onDelete('CASCADE');
    t.integer('user_id').unsigned().notNullable()
      .references('id').inTable('users').onDelete('CASCADE');
    t.decimal('jumlah_denda', 12, 2).notNullable();
    t.enum('status_bayar', ['belum_bayar', 'sudah_bayar']).defaultTo('belum_bayar');
    t.date('tanggal_bayar').nullable();
    t.timestamps(true, true);
    t.index(['status_bayar']);
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('fines');
};