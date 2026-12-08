const db = require('../config/database');

exports.index = async (req, res, next) => {
  try {
    const data = await db('reservations')
      .join('users', 'reservations.user_id', 'users.id')
      .join('books', 'reservations.book_id', 'books.id')
      .select(
        'reservations.*',
        'users.name as user_name',
        'users.no_kartu_anggota',
        'books.judul as book_judul'
      )
      .orderBy('reservations.created_at', 'desc');
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.store = async (req, res, next) => {
  try {
    const { book_id } = req.body;
    const user_id = req.user.id;

    // Cek buku
    const book = await db('books').where({ id: book_id }).first();
    if (!book) return res.status(404).json({ success: false, message: 'Buku tidak ditemukan' });

    // Cek duplikat
    const existing = await db('reservations')
      .where({ user_id, book_id, status: 'menunggu' })
      .first();
    if (existing) return res.status(400).json({ success: false, message: 'Anda sudah mengantre buku ini' });

    await db('reservations').insert({ user_id, book_id, status: 'menunggu' });
    res.status(201).json({ success: true, message: 'Berhasil masuk antrean reservasi' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};