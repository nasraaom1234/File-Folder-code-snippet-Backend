const express = require('express');
const router = express.Router();
const { uploadFile, uploadFolder, getUserFiles, deleteFile, downloadFile, downloadFolder } = require('../controllers/fileController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../config/uploadUtils');

router.route('/upload').post(protect, upload.single('file'), uploadFile);
router.route('/upload-folder').post(protect, upload.array('files'), uploadFolder);
router.route('/').get(protect, getUserFiles);
router.route('/:id').delete(protect, deleteFile);
router.route('/:id/download').get(protect, downloadFile);
router.route('/folder/:id/download').get(protect, downloadFolder);

module.exports = router;
