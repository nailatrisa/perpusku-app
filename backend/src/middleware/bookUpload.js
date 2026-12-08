const fs = require('node:fs');
const multer = require('multer');
const path = require('node:path');

const uploadRoot = path.join(__dirname, '../../uploads');
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = file.fieldname === 'file_pdf' ? 'books' : 'covers';
    const destination = path.join(uploadRoot, folder);
    fs.mkdirSync(destination, { recursive: true });
    cb(null, destination);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname).toLowerCase());
  },
});

const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();
  if (file.fieldname === 'cover') {
    const allowed = ['.jpeg', '.jpg', '.png', '.webp'];
    if (allowed.includes(extension) && /^image\/(jpeg|png|webp)$/.test(file.mimetype)) {
      return cb(null, true);
    }
    return cb(new Error('Hanya file gambar (jpg, png, webp) yang diizinkan untuk cover.'));
  }

  if (file.fieldname === 'file_pdf' && extension === '.pdf' && file.mimetype === 'application/pdf') {
    return cb(null, true);
  }
  return cb(new Error('File e-book harus berformat PDF.'));
};

const parseBookFiles = multer({
  storage,
  fileFilter,
  limits: { fileSize: 25 * 1024 * 1024 },
}).fields([
  { name: 'cover', maxCount: 1 },
  { name: 'file_pdf', maxCount: 1 },
]);

module.exports = (req, res, next) => {
  parseBookFiles(req, res, (err) => {
    if (err) return next(err);

    const cover = req.files?.cover?.[0];
    if (cover && cover.size > 2 * 1024 * 1024) {
      return fs.unlink(cover.path, (unlinkError) => {
        if (unlinkError) return next(unlinkError);
        next(new Error('Ukuran cover maksimal 2MB.'));
      });
    }

    next();
  });
};
