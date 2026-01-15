const validateSnippetCreate = (req, res, next) => {
    const { title, code, language } = req.body;
    if (!title || !code || !language) {
        res.status(400);
        throw new Error('Please include all fields: title, code, language');
    }
    next();
};

module.exports = {
    validateSnippetCreate
};
