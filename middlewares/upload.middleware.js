const multer = require('multer');

const ALLOWED_MIME = /^image\/(jpe?g|png|webp|gif|avif)$/i;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME.test(file.mimetype)) {
    cb(null, true);
    return;
  }
  const err = new Error('Only image files (jpg, png, webp, gif, avif) are allowed');
  err.status = 400;
  cb(err);
};

/** Shared multer instance: buffers uploads in memory so the service can stream them to Cloudinary. */
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
});

module.exports = upload;
