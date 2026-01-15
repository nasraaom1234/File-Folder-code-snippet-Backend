const validateFolderCreate = (req, res, next) => {
    const { name } = req.body;
    if (!name) {
        res.status(400);
        throw new Error('Please include a folder name');
    }
    next();
};

module.exports = {
    validateFolderCreate
};
