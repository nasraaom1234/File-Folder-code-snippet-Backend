const asyncHandler = require('express-async-handler');
const Snippet = require('../models/Snippet');

// @desc    Create a new snippet
// @route   POST /api/snippets
// @access  Private
const createSnippet = asyncHandler(async (req, res) => {
    const { title, code, language, tags } = req.body;

    if (!title || !code) {
        res.status(400);
        throw new Error('Please add all fields');
    }

    const snippet = await Snippet.create({
        user: req.user._id,
        title,
        code,
        language,
        tags
    });

    res.status(201).json(snippet);
});

// @desc    Get user snippets
// @route   GET /api/snippets
// @access  Private
const getSnippets = asyncHandler(async (req, res) => {
    const snippets = await Snippet.find({ user: req.user._id });
    res.json(snippets);
});

// @desc    Delete snippet
// @route   DELETE /api/snippets/:id
// @access  Private
const deleteSnippet = asyncHandler(async (req, res) => {
    const snippet = await Snippet.findById(req.params.id);

    if (snippet) {
        if (snippet.user.toString() !== req.user._id.toString()) {
            res.status(401);
            throw new Error('Not authorized');
        }
        await snippet.deleteOne();
        res.json({ message: 'Snippet removed' });
    } else {
        res.status(404);
        throw new Error('Snippet not found');
    }
});

module.exports = {
    createSnippet,
    getSnippets,
    deleteSnippet
};
