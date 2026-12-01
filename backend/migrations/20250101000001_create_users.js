exports.up = async function (knex) {
  await knex.schema.createTable('users', (t) => {
    t.increments('id').primary();
    t.string('name', 100).notNullable();
    t.string('email', 100).notNullable().unique();
    t.string('password', 255).notNullable();
    t.enum('role', ['admin', 'pustakawan', 'masyarakat']).defaultTo('masyarakat');
    t.string('nik', 16).unique().nullable();
    t.string('no_telepon', 20).nullable();
    t.text('alamat').nullable();
    t.string('no_kartu_anggota', 30).unique().nullable();
    t.string('qr_code', 100).unique().nullable();
    t.string('foto', 255).nullable();
    t.enum('status', ['aktif', 'nonaktif']).defaultTo('aktif');
    t.timestamps(true, true);
    t.index(['email']);
    t.index(['role']);
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('users');
};