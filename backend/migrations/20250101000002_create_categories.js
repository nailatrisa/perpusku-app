exports.up = async function (knex) {
  await knex.schema.createTable('categories', (t) => {
    t.increments('id').primary();
    t.string('nama_kategori', 100).notNullable();
    t.string('slug', 120).notNullable().unique();
    t.text('deskripsi').nullable();
    t.timestamps(true, true);
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('categories');
};