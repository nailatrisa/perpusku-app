exports.up = async function (knex) {
  await knex.schema.createTable('loans', (t) => {
    t.increments('id').primary();
    t.integer('user_id').unsigned().notNullable()
      .references('id').inTable('users').onDelete('CASCADE');
    t.integer('book_id').unsigned().notNullable()
      .references('id').inTable('books').onDelete('CASCADE');
    t.string('kode_pinjam', 30).notNullable().unique();
    t.date('tanggal_pinjam').notNullable();
    t.date('tanggal_jatuh_tempo').notNullable();
    t.date('tanggal_kembali').nullable();
    t.enum('status', ['dipinjam', 'dikembalikan', 'terlambat']).defaultTo('dipinjam');
    t.decimal('denda', 12, 2).defaultTo(0);
    t.boolean('pernah_diperpanjang').defaultTo(false);
    t.integer('petugas_id').unsigned().nullable()
      .references('id').inTable('users').onDelete('SET NULL');
    t.text('catatan').nullable();
    t.timestamps(true, true);
    t.index(['status']);
    t.index(['tanggal_pinjam']);
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('loans');
};