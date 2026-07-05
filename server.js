const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

const UPLOAD_DIR = path.join(__dirname, 'upload_images');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

app.use(express.static(path.join(__dirname, 'public')));
app.use('/upload_images', express.static(UPLOAD_DIR));

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const base = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9-_]/g, '_');
    cb(null, `${base}-${Date.now()}${ext}`);
  }
});

function imageFileFilter(req, file, cb) {
  if (/^image\//.test(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed.'));
  }
}

const upload = multer({
  storage: storage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 8 * 1024 * 1024 }
});

app.post('/upload', function (req, res) {
  upload.array('images', 12)(req, res, function (err) {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    if (!req.files || req.files.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: 'No images were uploaded.' });
    }

    const files = req.files.map(function (f) {
      return {
        name: f.filename,
        url: '/upload_images/' + f.filename,
        size: f.size
      };
    });

    res.json({
      success: true,
      message: files.length + ' image(s) uploaded successfully.',
      files: files
    });
  });
});

app.listen(PORT, function () {
  console.log('Click Fit is running at http://localhost:' + PORT);
});
