const express = require('express');
const upload = require('../middlewares/upload.middleware');
const { getAllGallery, getGalleryById, createGallery, updateGallery, deleteGallery } = require('../controllers/gallery.controller');

const router = express.Router();

router.post('/gallery', upload.array('images', 10), createGallery);
router.get('/gallery', getAllGallery);
router.get('/gallery/:id', getGalleryById);
router.put('/gallery/:id', upload.array('images', 10), updateGallery);
router.delete('/gallery/:id', deleteGallery);

module.exports = router;
