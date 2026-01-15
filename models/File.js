const mongoose = require('mongoose');

const fileSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    name: {
        type: String,
        required: true
    },
    path: {
        type: String,
        required: true
    },
    size: {
        type: Number,
        required: true
    },
    type: {
        type: String,
        required: true
    },
    folderName: {
        type: String,
        default: null
    },
    relativePath: {
        type: String,
        default: null
    }
}, {
    timestamps: true
});

const File = mongoose.model('File', fileSchema);
module.exports = File;
