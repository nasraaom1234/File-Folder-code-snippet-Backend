const mongoose = require('mongoose');

const snippetSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    title: {
        type: String,
        required: true
    },
    code: {
        type: String,
        required: true
    },
    language: {
        type: String,
        required: true,
        default: 'javascript'
    },
    tags: [{
        type: String
    }]
}, {
    timestamps: true
});

const Snippet = mongoose.model('Snippet', snippetSchema);

module.exports = Snippet;
