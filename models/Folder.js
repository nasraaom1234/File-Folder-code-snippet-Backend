const mongoose = require('mongoose');

const folderSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    name: {
        type: String,
        required: true
    },
    parentFolder: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Folder',
        default: null
    },
    path: {
        type: String,
        default: '' // Can be used to store breadcrumb-like path
    }
}, {
    timestamps: true
});

const Folder = mongoose.model('Folder', folderSchema);
module.exports = Folder;
