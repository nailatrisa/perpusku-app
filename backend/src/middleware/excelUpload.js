const multer = require('multer');
const path = require('node:path');

const parseExcel = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (path.extname(file.originalname).toLowerCase() !== '.xlsx') {
      return cb(new Error('File harus berformat .xlsx.'));
    }
    cb(null, true);
  },
}).single('file');

module.exports = (req, res, next) => {
  parseExcel(req, res, (err) => {
    if (err) return res.status(400).json({ success: false, message: err.message });
    if (!req.file) return res.status(400).json({ success: false, message: 'File Excel wajib diunggah.' });
    next();
  });
};
