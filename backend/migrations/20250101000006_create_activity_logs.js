exports.up = async function (knex) {
  await knex.schema.createTable('activity_logs', (t) => {
    t.increments('id').primary();
    t.integer('user_id').unsigned().nullable()
      .references('id').inTable('users').onDelete('SET NULL');
    t.string('aktivitas', 100).notNullable();
    t.text('deskripsi').nullable();
    t.string('ip_address', 45).nullable();
    t.timestamps(true, true);
    t.index(['aktivitas']);
    t.index(['created_at']);
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('activity_logs');
};