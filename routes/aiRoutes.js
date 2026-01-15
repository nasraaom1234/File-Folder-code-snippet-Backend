const express = require('express');
const router = express.Router();
const { explainCode, chatAI } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.post('/explain', protect, explainCode);
router.post('/chat', protect, chatAI);

module.exports = router;
