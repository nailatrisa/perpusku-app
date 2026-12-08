const db = require('../config/database');

exports.checkIn = async (req, res, next) => {
  try {
    const { user_id } = req.body;
    if (!user_id) {
      return res.status(400).json({ success: false, message: 'ID pengunjung wajib diisi.' });
    }

    const user = await db('users').select('id', 'name').where({ id: user_id }).first();
    if (!user) {
      return res.status(404).json({ success: false, message: 'Pengunjung tidak ditemukan.' });
    }

    const existing = await db('visits')
      .where({ user_id })
      .whereRaw('DATE(check_in) = CURDATE()')
      .first();
    if (existing) {
      return res.status(409).json({
        success: false,
        message: existing.check_out
          ? 'Pengunjung sudah melakukan presensi hari ini.'
          : 'Pengunjung sudah check-in hari ini.',
        data: { visit: existing, user },
      });
    }

    const [id] = await db('visits').insert({ user_id, check_in: new Date() });
    const visit = await db('visits').where({ id }).first();
    res.status(201).json({
      success: true,
      message: 'Presensi masuk berhasil.',
      data: { visit, user },
    });
  } catch (err) { next(err); }
};

exports.checkOut = async (req, res, next) => {
  try {
    const { visit_id, user_id } = req.body;
    if (!visit_id && !user_id) {
      return res.status(400).json({ success: false, message: 'ID presensi atau ID pengunjung wajib diisi.' });
    }

    let query = db('visits').whereNull('check_out');
    if (visit_id) {
      query = query.where({ id: visit_id });
    } else {
      query = query.where({ user_id }).whereRaw('DATE(check_in) = CURDATE()');
    }

    const visit = await query.first();
    if (!visit) {
      return res.status(404).json({ success: false, message: 'Presensi aktif tidak ditemukan.' });
    }

    await db('visits').where({ id: visit.id }).update({
      check_out: new Date(),
      updated_at: new Date(),
    });
    const updated = await db('visits').where({ id: visit.id }).first();
    res.json({ success: true, message: 'Presensi keluar berhasil.', data: updated });
  } catch (err) { next(err); }
};

exports.index = async (req, res, next) => {
  try {
    const visits = await db('visits')
      .join('users', 'visits.user_id', 'users.id')
      .select(
        'visits.id',
        'visits.user_id',
        'visits.check_in',
        'visits.check_out',
        'users.name as user_name'
      )
      .whereRaw('DATE(visits.check_in) = CURDATE()')
      .orderBy('visits.check_in', 'desc');
    res.json({ success: true, data: visits });
  } catch (err) { next(err); }
};
