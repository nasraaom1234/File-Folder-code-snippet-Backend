const asyncHandler = require('express-async-handler');
const Folder = require('../models/Folder');

// @desc    Create a new folder
// @route   POST /api/folders
// @access  Private
const createFolder = asyncHandler(async (req, res) => {
    const { name, parentFolder } = req.body;

    if (!name) {
        res.status(400);
        throw new Error('Please add a folder name');
    }

    const folder = await Folder.create({
        user: req.user._id,
        name,
        parentFolder: parentFolder || null,
    });

    res.status(201).json(folder);
});

// @desc    Get all folders for a user
// @route   GET /api/folders
// @access  Private
const getUserFolders = asyncHandler(async (req, res) => {
    const folders = await Folder.find({ user: req.user._id });
    res.json(folders);
});

// @desc    Delete a folder
// @route   DELETE /api/folders/:id
// @access  Private
const deleteFolder = asyncHandler(async (req, res) => {
    const folder = await Folder.findById(req.params.id);

    if (folder) {
        if (folder.user.toString() !== req.user._id.toString()) {
            res.status(401);
            throw new Error('Not authorized');
        }
        await folder.deleteOne();
        res.json({ message: 'Folder removed' });
    } else {
        res.status(404);
        throw new Error('Folder not found');
    }
});

module.exports = {
    createFolder,
    getUserFolders,
    deleteFolder,
};
