const express = require('express');
const router = express.Router();
const { createSnippet, getSnippets, deleteSnippet } = require('../controllers/snippetController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(protect, getSnippets).post(protect, createSnippet);
router.route('/:id').delete(protect, deleteSnippet);

module.exports = router;
