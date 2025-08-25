import express from 'express';
import multer from 'multer';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const app = express();
const upload = multer({ dest: 'uploads/' });

// Serve static frontend
app.use(express.static('public'));

app.post('/resize', upload.single('image'), async (req, res) => {
  try {
    let quality = 80;
    let buffer = await sharp(req.file.path)
      .resize({ width: 2000, withoutEnlargement: true })
      .jpeg({ quality })
      .toBuffer();

    while (buffer.length > 2 * 1024 * 1024 && quality > 30) {
      quality -= 10;
      buffer = await sharp(req.file.path)
        .resize({ width: 2000, withoutEnlargement: true })
        .jpeg({ quality })
        .toBuffer();
    }

    res.set('Content-Type', 'image/jpeg');
    res.send(buffer);

    fs.unlinkSync(req.file.path);
  } catch (err) {
    res.status(500).send('Error processing image');
  }
});

app.listen(3000, () => console.log('🚀 Server running at http://localhost:3000'));
