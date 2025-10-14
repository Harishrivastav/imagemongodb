const express = require('express');
const multer = require('multer');
const Image = require('./models/Image');

const router = express.Router();
const upload = multer();

// Home / Upload page
router.get('/', async (req, res) => {
  const images = await Image.find().sort({ uploadedAt: -1 }).limit(20);
  res.render('upload', { images });
});

// Upload image
router.post('/upload', upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).send('No file');
  const img = new Image({
    name: req.file.originalname,
    data: req.file.buffer,
    contentType: req.file.mimetype
  });
  await img.save();
  res.redirect('/');
});

// Fetch image by _id as raw buffer (optional)
router.get('/image/:id', async (req, res) => {
  try {
    const img = await Image.findById(req.params.id);
    if (!img) return res.status(404).send('Image not found');
    res.contentType(img.contentType);
    res.send(img.data);
  } catch (err) {
    res.status(400).send('Invalid image ID');
  }
});

// Gallery page (Base64 conversion)
router.get('/gallery', async (req, res) => {
  const images = await Image.find().sort({ uploadedAt: -1 });

  // Convert buffer to Base64
  const formattedImages = images.map(img => ({
    name: img.name,
    contentType: img.contentType,
    data: img.data.toString('base64')
  }));

  res.render('gallery', { images: formattedImages });
});

module.exports = router;
