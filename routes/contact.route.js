const express = require('express');

const router = express.Router();
const {
  createContact,
  getAllContact,
  getContactById,
  updateContact,
  replyContact,
  deleteContact,
} = require('../controllers/contact.controller');

router.post('/contact/create', createContact);
router.get('/contact', getAllContact);
router.get('/contact/:id', getContactById);
router.post('/contact/:id/reply', replyContact);
router.put('/contact/:id', updateContact);
router.delete('/contact/:id', deleteContact);

module.exports = router;
