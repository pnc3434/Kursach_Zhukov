module.exports = {
    isAuthApi: (req, res, next) => {
        if (req.session.userId) return next();
        res.status(401).json({ error: 'Не авторизован' });
    },
    isAdminApi: (req, res, next) => {
        if (req.session.userRole === 'admin') return next();
        res.status(403).json({ error: 'Доступ запрещён' });
    }
};