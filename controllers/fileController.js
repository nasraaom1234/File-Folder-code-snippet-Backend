const asyncHandler = require('express-async-handler');
const File = require('../models/File');
const Folder = require('../models/Folder');

// @desc    Upload a single file
// @route   POST /api/files/upload
// @access  Private
const uploadFile = asyncHandler(async (req, res) => {
    if (!req.file) {
        res.status(400);
        throw new Error('No file uploaded');
    }

    const { folderName } = req.body;

    if (folderName) {
        // Ensure folder exists in the Folder collection
        const existingFolder = await Folder.findOne({ user: req.user._id, name: folderName });
        if (!existingFolder) {
            await Folder.create({ user: req.user._id, name: folderName });
        }
    }

    const file = await File.create({
        user: req.user._id,
        name: req.file.originalname,
        path: req.file.path,
        size: req.file.size,
        type: req.file.mimetype,
        folderName: folderName || null,
        relativePath: req.body.relativePath || req.file.originalname
    });

    res.status(201).json(file);
});

// @desc    Upload multiple files (folder)
// @route   POST /api/files/upload-folder
// @access  Private
const uploadFolder = asyncHandler(async (req, res) => {
    if (!req.files || req.files.length === 0) {
        res.status(400);
        throw new Error('No files uploaded');
    }

    let { folderName, relativePaths } = req.body;
    const paths = Array.isArray(relativePaths) ? relativePaths : [relativePaths];

    // If no folder name provided, try to extract from the first path
    if (!folderName && paths.length > 0) {
        const firstPath = paths[0];
        if (firstPath.includes('/')) {
            folderName = firstPath.split('/')[0];
        }
    }

    if (folderName) {
        // Ensure folder exists in the Folder collection
        const existingFolder = await Folder.findOne({ user: req.user._id, name: folderName });
        if (!existingFolder) {
            await Folder.create({ user: req.user._id, name: folderName });
        }
    }

    const filesData = req.files.map((file, index) => ({
        user: req.user._id,
        name: file.originalname,
        path: file.path,
        size: file.size,
        type: file.mimetype,
        folderName: folderName || null,
        relativePath: paths[index] || file.originalname
    }));

    const files = await File.insertMany(filesData);

    res.status(201).json(files);
});

// @desc    Get all files for a user
// @route   GET /api/files
// @access  Private
const getUserFiles = asyncHandler(async (req, res) => {
    const files = await File.find({ user: req.user._id });
    res.json(files);
});

// @desc    Delete a file
// @route   DELETE /api/files/:id
// @access  Private
const deleteFile = asyncHandler(async (req, res) => {
    const file = await File.findById(req.params.id);

    if (file) {
        if (file.user.toString() !== req.user._id.toString()) {
            res.status(401);
            throw new Error('Not authorized');
        }
        await file.deleteOne();
        res.json({ message: 'File removed' });
    } else {
        res.status(404);
        throw new Error('File not found');
    }
});

// @desc    Download a file
// @route   GET /api/files/:id/download
// @access  Private
const downloadFile = asyncHandler(async (req, res) => {
    const file = await File.findById(req.params.id);

    if (file) {
        if (file.user.toString() !== req.user._id.toString()) {
            res.status(401);
            throw new Error('Not authorized');
        }
        res.download(file.path, file.name);
    } else {
        res.status(404);
        throw new Error('File not found');
    }
});

const archiver = require('archiver');
const fs = require('fs');

// @desc    Download a folder as a ZIP
// @route   GET /api/files/folder/:id/download
// @access  Private
const downloadFolder = asyncHandler(async (req, res) => {
    const folder = await Folder.findById(req.params.id);

    if (!folder) {
        res.status(404);
        throw new Error('Folder not found');
    }

    if (folder.user.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized');
    }

    // Find all files belonging to this folder
    const files = await File.find({ user: req.user._id, folderName: folder.name });

    if (!files || files.length === 0) {
        res.status(404);
        throw new Error('No files found in this folder');
    }

    // Initialize archiver
    const archive = archiver('zip', {
        zlib: { level: 9 } // Sets the compression level.
    });

    res.attachment(`${folder.name}.zip`);

    archive.on('error', (err) => {
        throw err;
    });

    // Pipe archive data to the response
    archive.pipe(res);

    // Append files to the archive
    files.forEach(file => {
        if (fs.existsSync(file.path)) {
            // Use relativePath if available for structure, otherwise use file name
            const archivePath = file.relativePath || file.name;
            archive.file(file.path, { name: archivePath });
        }
    });

    // Finalize the archive
    await archive.finalize();
});

module.exports = {
    uploadFile,
    uploadFolder,
    getUserFiles,
    deleteFile,
    downloadFile,
    downloadFolder
};
