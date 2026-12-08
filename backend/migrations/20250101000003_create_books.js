exports.up = async function (knex) {
  await knex.schema.createTable('books', (t) => {
    t.increments('id').primary();
    t.integer('category_id').unsigned().notNullable()
      .references('id').inTable('categories').onDelete('CASCADE');
    t.string('judul', 200).notNullable();
    t.string('slug', 220).notNullable().unique();
    t.string('penulis', 150).notNullable();
    t.string('penerbit', 150).nullable();
    t.integer('tahun_terbit').nullable();
    t.string('isbn', 20).unique().nullable();
    t.integer('stok_total').defaultTo(1);
    t.integer('stok_tersedia').defaultTo(1);
    t.text('deskripsi').nullable();
    t.string('cover', 255).nullable();
    t.string('qr_code', 100).notNullable().unique();
    t.string('lokasi_rak', 50).nullable();
    t.timestamps(true, true);
    t.index(['judul']);
    t.index(['penulis']);
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('books');
};