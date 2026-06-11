const router = require('express').Router();
const path = require('path');

router.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

router.get('/design/:id', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/design.html'));
});

router.get('/auth/login', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/login.html'));
});
router.get('/auth/register', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/register.html'));
});

router.get('/cabinet', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/cabinet.html'));
});

router.get('/designs/upload', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/upload.html'));
});

router.get('/cart', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/cart.html'));
});
router.get('/orders/checkout', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/checkout.html'));
});

router.get('/admin/moderate', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/admin-moderate.html'));
});

router.get('/admin/withdrawals', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/admin-withdrawals.html'));
});

router.get('/admin/search', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/admin-search.html'));
});

module.exports = router;