const express = require('express');
const multer = require('multer');
const potrace = require('potrace');
const Jimp = require('jimp');
const app = express();
const upload = multer();

app.post('/api/vectorize', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const img = await Jimp.read(req.file.buffer);
    const numColors = parseInt(req.query.colors || "8", 10);

    img.posterize(numColors);

    img.getBuffer(Jimp.MIME_PNG, (err, buffer) => {
      if (err) return res.status(500).json({ error: 'Image processing failed' });

      potrace.trace(buffer, { color: 'auto', turdSize: 50 }, (err, svg) => {
        if (err) return res.status(500).json({ error: 'Vectorization failed' });

        res.json({ svg });
      });
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = app;
