const db = require('../config/database');
const ExcelJS = require('exceljs');
const { generateQrCode } = require('../utils/helpers');
const slugify = (str) => str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Math.random().toString(36).slice(2, 7);

exports.index = async (req, res, next) => {
  try {
    const { search, category_id, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let query = db('books').join('categories', 'books.category_id', 'categories.id')
      .select('books.*', 'categories.nama_kategori as kategori');

    if (search) {
      query = query.where(function () {
        this.where('books.judul', 'like', `%${search}%`)
          .orWhere('books.penulis', 'like', `%${search}%`)
          .orWhere('books.isbn', 'like', `%${search}%`);
      });
    }
    if (category_id) query = query.where('books.category_id', category_id);

    const totalQuery = query.clone().clearSelect().clearOrder().count('books.id as total').first();
    const total = (await totalQuery).total;

    const books = await query.orderBy('books.created_at', 'desc').limit(limit).offset(offset);

    res.json({
      success: true,
      data: books,
      pagination: { page: Number(page), limit: Number(limit), total, total_pages: Math.ceil(total / limit) },
    });
  } catch (err) { next(err); }
};

exports.show = async (req, res, next) => {
  try {
    const book = await db('books')
      .join('categories', 'books.category_id', 'categories.id')
      .select('books.*', 'categories.nama_kategori as kategori')
      .where('books.id', req.params.id).first();
    if (!book) return res.status(404).json({ success: false, message: 'Buku tidak ditemukan.' });
    res.json({ success: true, data: book });
  } catch (err) { next(err); }
};

exports.store = async (req, res, next) => {
  try {
    const data = req.body;
    
    // Handle Cover & PDF
    if (req.files && req.files['cover']) data.cover = `covers/${req.files['cover'][0].filename}`;
    if (req.files && req.files['file_pdf']) data.file_pdf = `books/${req.files['file_pdf'][0].filename}`;

    const stok_total = parseInt(data.stok_total) || 1;
    const [id] = await db('books').insert({
      ...data,
      slug: require('../utils/helpers').slugify(data.judul) + '-' + Date.now(),
      stok_total,
      stok_tersedia: stok_total,
      qr_code: require('../utils/helpers').generateQrCode('BK'),
    });
    const book = await db('books').where({ id }).first();
    res.status(201).json({ success: true, message: 'Buku ditambahkan.', data: book });
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = req.body;

    if (req.files && req.files['cover']) data.cover = `covers/${req.files['cover'][0].filename}`;
    if (req.files && req.files['file_pdf']) data.file_pdf = `books/${req.files['file_pdf'][0].filename}`;

    const book = await db('books').where({ id }).first();
    if (!book) return res.status(404).json({ success: false, message: 'Buku tidak ditemukan.' });

    if (data.stok_total) {
      const selisih = parseInt(data.stok_total) - book.stok_total;
      data.stok_total = parseInt(data.stok_total);
      data.stok_tersedia = Math.max(0, book.stok_tersedia + selisih);
    }

    await db('books').where({ id }).update({ ...data, updated_at: new Date() });
    const updated = await db('books').where({ id }).first();
    res.json({ success: true, message: 'Buku diupdate.', data: updated });
  } catch (err) { next(err); }
};

exports.destroy = async (req, res, next) => {
  try {
    const { id } = req.params;
    const active = await db('loans').where({ book_id: id, status: 'dipinjam' }).count('id as c').first();
    if (active.c > 0) return res.status(400).json({ success: false, message: 'Buku sedang dipinjam.' });

    await db('books').where({ id }).del();
    res.json({ success: true, message: 'Buku dihapus.' });
  } catch (err) { next(err); }
};

exports.reportLost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const book = await db('books').where({ id }).first();
    if (!book) return res.status(404).json({ success: false, message: 'Buku tidak ditemukan.' });
    if (book.status_kondisi === 'hilang') {
      return res.status(400).json({ success: false, message: 'Buku sudah dilaporkan hilang.' });
    }
    await db.transaction(async (trx) => {
      await trx('books').where({ id }).update({
        status_kondisi: 'hilang',
        stok_tersedia: trx.raw('GREATEST(stok_tersedia - 1, 0)'),
        updated_at: new Date(),
      });
    });
    const updated = await db('books').where({ id }).first();
    res.json({ success: true, message: 'Buku ditandai hilang dan stok tersedia dikurangi.', data: updated });
  } catch (err) { next(err); }
};

exports.importExcel = async (req, res, next) => {
  try {
    const workbook = new ExcelJS.Workbook();
    try {
      await workbook.xlsx.load(req.file.buffer);
    } catch {
      return res.status(400).json({ success: false, message: 'File Excel tidak valid atau rusak.' });
    }
    const worksheet = workbook.worksheets[0];
    if (!worksheet || worksheet.rowCount < 2) {
      return res.status(400).json({ success: false, message: 'File Excel tidak memiliki data buku.' });
    }

    const normalizeHeader = (value) => String(value || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
    const columns = {};
    worksheet.getRow(1).eachCell((cell, columnNumber) => {
      columns[normalizeHeader(cell.text)] = columnNumber;
    });

    const requiredColumns = ['category_id', 'judul', 'penulis'];
    const missingColumns = requiredColumns.filter((column) => !columns[column]);
    if (missingColumns.length) {
      return res.status(400).json({
        success: false,
        message: `Kolom wajib tidak ditemukan: ${missingColumns.join(', ')}.`,
      });
    }

    const readCell = (row, key) => {
      if (!columns[key]) return null;
      const value = row.getCell(columns[key]).value;
      if (value && typeof value === 'object') {
        if (value.result !== undefined) return value.result;
        if (value.text !== undefined) return value.text;
      }
      return value;
    };
    const textCell = (row, key) => {
      const value = readCell(row, key);
      return value === null || value === undefined ? '' : String(value).trim();
    };
    const records = [];

    for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber += 1) {
      const row = worksheet.getRow(rowNumber);
      if (!Object.keys(columns).some((key) => textCell(row, key) !== '')) continue;

      const judul = textCell(row, 'judul');
      const penulis = textCell(row, 'penulis');
      const categoryId = Number(readCell(row, 'category_id'));
      const stokTotalText = textCell(row, 'stok_total');
      const stokTersediaText = textCell(row, 'stok_tersedia');
      const tahunText = textCell(row, 'tahun_terbit');
      const stokTotal = stokTotalText ? Number(stokTotalText) : 1;
      const stokTersedia = stokTersediaText ? Number(stokTersediaText) : stokTotal;
      const tahunTerbit = tahunText ? Number(tahunText) : null;
      const statusKondisi = textCell(row, 'status_kondisi') || 'baik';

      if (!judul || !penulis || !Number.isInteger(categoryId) || categoryId < 1) {
        return res.status(400).json({ success: false, message: `Data wajib tidak valid pada baris ${rowNumber}.` });
      }
      if (!Number.isInteger(stokTotal) || stokTotal < 1 ||
        !Number.isInteger(stokTersedia) || stokTersedia < 0 || stokTersedia > stokTotal) {
        return res.status(400).json({ success: false, message: `Stok tidak valid pada baris ${rowNumber}.` });
      }
      if (tahunTerbit !== null && !Number.isInteger(tahunTerbit)) {
        return res.status(400).json({ success: false, message: `Tahun terbit tidak valid pada baris ${rowNumber}.` });
      }
      if (!['baik', 'hilang', 'rusak'].includes(statusKondisi)) {
        return res.status(400).json({ success: false, message: `Status kondisi tidak valid pada baris ${rowNumber}.` });
      }

      records.push({
        rowNumber,
        category_id: categoryId,
        judul,
        penulis,
        penerbit: textCell(row, 'penerbit') || null,
        tahun_terbit: tahunTerbit,
        isbn: textCell(row, 'isbn') || null,
        stok_total: stokTotal,
        stok_tersedia: stokTersedia,
        deskripsi: textCell(row, 'deskripsi') || null,
        lokasi_rak: textCell(row, 'lokasi_rak') || null,
        status_kondisi: statusKondisi,
      });
    }

    if (!records.length) {
      return res.status(400).json({ success: false, message: 'Tidak ada baris buku yang dapat diimpor.' });
    }

    const categoryIds = [...new Set(records.map((record) => record.category_id))];
    const foundCategoryIds = await db('categories').whereIn('id', categoryIds).pluck('id');
    const validCategoryIds = new Set(foundCategoryIds.map(Number));
    const invalidCategory = records.find((record) => !validCategoryIds.has(record.category_id));
    if (invalidCategory) {
      return res.status(400).json({
        success: false,
        message: `Kategori tidak ditemukan pada baris ${invalidCategory.rowNumber}.`,
      });
    }

    await db.transaction(async (trx) => {
      for (const record of records) {
        const { rowNumber, ...book } = record;
        await trx('books').insert({
          ...book,
          slug: slugify(book.judul),
          qr_code: generateQrCode('BK'),
        });
      }
    });

    res.status(201).json({
      success: true,
      message: `${records.length} buku berhasil diimpor.`,
      data: { imported: records.length },
    });
  } catch (err) { next(err); }
};