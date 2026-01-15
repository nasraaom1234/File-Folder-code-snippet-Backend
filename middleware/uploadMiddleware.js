const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, 'uploads/files/');
    },
    filename(req, file, cb) {
        cb(
            null,
            `${Date.now()}-${file.originalname}`
        );
    },
});

const upload = multer({
    storage,
    // limits: { fileSize: 10000000 }, // 10MB limit example
    fileFilter: function (req, file, cb) {
        checkFileType(file, cb);
    },
});

function checkFileType(file, cb) {
    // Allowed ext
    const filetypes = /jpeg|jpg|png|pdf|doc|docx|txt|js|jsx|ts|tsx|html|css|json|md/;
    // Check ext
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    // Check mime
    // const mimetype = filetypes.test(file.mimetype); // Mimetype checking can be tricky with some code files

    if (extname) {
        return cb(null, true);
    } else {
        cb(new Error('File type not supported!'));
    }
}

module.exports = upload;
