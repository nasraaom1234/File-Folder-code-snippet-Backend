const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, uploadDir);
    },
    filename(req, file, cb) {
        // Use original name but handle duplicates/timestamps if needed?
        // For now, prepend timestamp to avoid collisions
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const checkFileType = (file, cb) => {
    // Determine allowed file types if necessary. Allowing all for now as per requirements "anytime access to work"
    // specific requirement says "Select programming language" for snippets, but for files it says "manage files".
    // We will allow all.
    cb(null, true);
};

const upload = multer({
    storage,
    limits: {
        fileSize: 1024 * 1024 * 1024, // 1GB per file
        files: 1000 // 100GB capacity total target
    },
});

module.exports = upload;
