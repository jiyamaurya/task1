const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  createForm,
  getForms,
  getForm,
  updateForm,
  deleteForm,
  togglePublish
} = require('../controllers/formController');

router.post('/', auth, createForm);
router.get('/', auth, getForms);
router.get('/:id', getForm);
router.put('/:id', auth, updateForm);
router.delete('/:id', auth, deleteForm);
router.patch('/:id/publish', auth, togglePublish);

module.exports = router;