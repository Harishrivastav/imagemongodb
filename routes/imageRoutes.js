const express = require('express');
const multer = require('multer');
const Image = require('../models/Image');


const router = express.Router();
const upload = multer();


router.get('/', async (req, res) => {
const images = await Image.find().sort({ uploadedAt: -1 }).limit(20);
res.render('upload', { images });
});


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

router.get('/image/:name', async (req, res) => {
  const img = await Image.findOne({ name: req.params.name });
  if (!img) return res.status(404).send('Image not found');
  res.contentType(img.contentType);
  res.send(img.data);
});



router.get('/gallery', async (req, res) => {
const images = await Image.find().sort({ uploadedAt: -1 });
res.render('gallery', { images });
});


module.exports = router;