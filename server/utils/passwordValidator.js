const PASSWORD_RULES = [
    {
        test: (pw) => pw.length >= 8,
        message: 'at least 8 characters',
    },
    {
        test: (pw) => /[a-z]/.test(pw),
        message: 'one lowercase letter',
    },
    {
        test: (pw) => /[A-Z]/.test(pw),
        message: 'one uppercase letter',
    },
    {
        test: (pw) => /[0-9]/.test(pw),
        message: 'one number',
    },
    {
        test: (pw) => /[^A-Za-z0-9]/.test(pw),
        message: 'one special character',
    },
];

const validateStrongPassword = (password) => {
    if (typeof password !== 'string') {
        return { valid: false, message: 'Password must be a string.' };
    }

    const failed = PASSWORD_RULES.filter((rule) => !rule.test(password));
    if (failed.length > 0) {
        return {
            valid: false,
            message: `Password must include ${failed.map((r) => r.message).join(', ')}.`,
        };
    }

    return { valid: true, message: '' };
};

module.exports = { validateStrongPassword };
