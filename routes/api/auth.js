const router = require('express').Router();
const User = require('../../models/User');

router.post('/register', async (req, res) => {
    const { username, email, password } = req.body;
    try {
        const user = new User({ username, email, password });
        await user.save();
        req.session.userId = user._id;
        req.session.userRole = user.role;
        res.json({ success: true, role: user.role });
    } catch(e) {
        res.status(400).json({ error: e.message });
    }
});

router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (user && await user.comparePassword(password)) {
        req.session.userId = user._id;
        req.session.userRole = user.role;
        res.json({ success: true, role: user.role });
    } else {
        res.status(401).json({ error: 'Неверные данные' });
    }
});

router.post('/logout', (req, res) => {
    req.session.destroy();
    res.json({ success: true });
});

router.get('/me', async (req, res) => {
    if (!req.session.userId) return res.json({ user: null });
    const user = await User.findById(req.session.userId).select('-password');
    res.json({ user });
});

module.exports = router;