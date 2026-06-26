const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  submitResponse,
  getResponses,
  deleteResponse
} = require('../controllers/responseController');

router.post('/forms/:id/submit', submitResponse);
router.get('/forms/:id/responses', auth, getResponses);
router.delete('/forms/:id/responses/:responseId', auth, deleteResponse);

module.exports = router;