const router = require('express').Router();
const Design = require('../../models/Design');
const upload = require('../../middleware/upload');

router.get('/', (req, res) => {
    res.json({ cart: req.session.cart || [] });
});

router.post('/add-design', async (req, res) => {
    const { designId } = req.body;
    const design = await Design.findById(designId);
    if (!design || design.status !== 'approved') return res.status(404).json({ error: 'Дизайн не найден' });
    req.session.cart.push({
        designId: design._id,
        type: design.type,
        price: design.price,
        imageUrl: design.imageUrl,
        isCustom: false
    });
    res.json({ success: true, cart: req.session.cart });
});

router.post('/add-custom', upload.single('customImage'), (req, res) => {
    const { type } = req.body;
    if (!req.file) return res.status(400).json({ error: 'Загрузите изображение' });
    const customImgPath = '/uploads/' + req.file.filename;
    req.session.cart.push({
        designId: null,
        type: type,
        price: type === 'tshirt' ? 1500 : 4000,
        imageUrl: customImgPath,
        isCustom: true
    });
    res.json({ success: true, cart: req.session.cart });
});

router.delete('/remove/:index', (req, res) => {
    const idx = parseInt(req.params.index);
    if (!isNaN(idx) && idx >= 0 && idx < req.session.cart.length) {
        req.session.cart.splice(idx, 1);
    }
    res.json({ success: true, cart: req.session.cart });
});

router.delete('/clear', (req, res) => {
    req.session.cart = [];
    res.json({ success: true });
});

module.exports = router;