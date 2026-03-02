const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uuidv4()}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedMimes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];
  const allowedExts = ['.pdf', '.doc', '.docx'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedMimes.includes(file.mimetype) || allowedExts.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, DOC, and DOCX files are accepted.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: (parseInt(process.env.MAX_FILE_SIZE_MB) || 5) * 1024 * 1024,
    files: 1
  }
});

async function extractText(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  if (ext === '.pdf') {
    const buffer = fs.readFileSync(filePath);
    const data = await pdfParse(buffer);
    return { text: data.text, pages: data.numpages };
  }

  if (ext === '.doc' || ext === '.docx') {
    const result = await mammoth.extractRawText({ path: filePath });
    return { text: result.value, pages: null };
  }

  throw new Error('Unsupported file format');
}

router.post('/', (req, res, next) => {
  upload.single('resume')(req, res, async (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ error: `File too large. Maximum size is ${process.env.MAX_FILE_SIZE_MB || 5}MB.` });
      }
      return res.status(400).json({ error: err.message });
    }
    if (err) {
      return res.status(400).json({ error: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded. Please attach a resume file.' });
    }

    try {
      const { text, pages } = await extractText(req.file.path);

      if (!text || text.trim().length < 100) {
        fs.unlinkSync(req.file.path);
        return res.status(422).json({
          error: 'Could not extract meaningful text from file. Ensure the resume contains readable text (not scanned images).'
        });
      }

      const cleanupMs = (parseFloat(process.env.UPLOAD_CLEANUP_HOURS) || 1) * 60 * 60 * 1000;
      setTimeout(() => {
        try {
          if (fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
            console.log(`[Privacy] Auto-deleted: ${req.file.filename}`);
          }
        } catch (e) { /* ignore */ }
      }, cleanupMs);

      const cleanText = text.replace(/\s+/g, ' ').trim();

      res.json({
        success: true,
        fileId: req.file.filename,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        pages,
        wordCount: cleanText.split(/\s+/).length,
        charCount: cleanText.length,
        text: cleanText.substring(0, 12000),
        uploadedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + cleanupMs).toISOString(),
        message: 'Resume parsed successfully'
      });

    } catch (error) {
      if (req.file?.path && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      console.error('[Upload Error]', error.message);
      res.status(500).json({ error: 'Failed to process file: ' + error.message });
    }
  });
});

router.delete('/:fileId', (req, res) => {
  const fileId = req.params.fileId;

  if (!/^[a-f0-9-]{36}\.(pdf|doc|docx)$/i.test(fileId)) {
    return res.status(400).json({ error: 'Invalid file identifier' });
  }

  const filePath = path.join(uploadsDir, fileId);

  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`[Privacy] Manual delete: ${fileId}`);
      res.json({ success: true, message: 'File permanently deleted' });
    } else {
      res.json({ success: true, message: 'File already removed' });
    }
  } catch (e) {
    res.status(500).json({ error: 'Failed to delete file' });
  }
});

module.exports = router;
