exports.up = async function (knex) {
  await knex.schema.alterTable('loans', (t) => {
    t.dropColumn('status');
  });
  
  await knex.schema.alterTable('loans', (t) => {
    t.enum('status', ['pending', 'disetujui', 'ditolak', 'dipinjam', 'dikembalikan', 'terlambat'])
      .defaultTo('pending')
      .after('tanggal_kembali');
    t.integer('approved_by').unsigned().nullable().after('petugas_id');
    t.timestamp('approved_at').nullable().after('approved_by');
    t.text('rejected_reason').nullable().after('approved_at');
  });

  await knex.schema.alterTable('loans', (t) => {
    t.foreign('approved_by').references('id').inTable('users').onDelete('SET NULL');
  });
};

exports.down = async function (knex) {
  await knex.schema.alterTable('loans', (t) => {
    t.dropForeign('approved_by');
    t.dropColumn('approved_by');
    t.dropColumn('approved_at');
    t.dropColumn('rejected_reason');
    t.dropColumn('status');
  });
  
  await knex.schema.alterTable('loans', (t) => {
    t.enum('status', ['dipinjam', 'dikembalikan', 'terlambat']).defaultTo('dipinjam');
  });
};