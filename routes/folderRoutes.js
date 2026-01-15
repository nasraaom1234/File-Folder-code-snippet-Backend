const express = require('express');
const router = express.Router();
const {
    createFolder,
    getUserFolders,
    deleteFolder,
} = require('../controllers/folderController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').post(protect, createFolder).get(protect, getUserFolders);
router.route('/:id').delete(protect, deleteFolder);

module.exports = router;
