const express = require('express');
const router = express.Router();
const { explainCode, chatAI, improveCode, getChatHistory, getChatSession, deleteChat } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.post('/explain', protect, explainCode);
router.post('/chat', protect, chatAI);
router.post('/improve', protect, improveCode);
router.get('/history', protect, getChatHistory);
router.get('/history/:id', protect, getChatSession);
router.delete('/history/:id', protect, deleteChat);

module.exports = router;
