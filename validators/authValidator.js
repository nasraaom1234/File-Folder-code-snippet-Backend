const validateRegister = (req, res, next) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        res.status(400);
        throw new Error('Please include all fields: name, email, password');
    }
    // Basic email validation regex could go here
    next();
};

const validateLogin = (req, res, next) => {
    const { email, password } = req.body;
    if (!email || !password) {
        res.status(400);
        throw new Error('Please include all fields: email, password');
    }
    next();
};

module.exports = {
    validateRegister,
    validateLogin
};
