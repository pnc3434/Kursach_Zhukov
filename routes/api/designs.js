const router = require('express').Router();
const Design = require('../../models/Design');
const upload = require('../../middleware/upload');
const { isAuthApi } = require('../../middleware/auth');

router.get('/', async (req, res) => {
    const { search, category } = req.query;
    let filter = { status: 'approved' };
    if (search) {
        filter.$or = [
            { title: { $regex: search, $options: 'i' } },
            { article: { $regex: search, $options: 'i' } }
        ];
    }
    if (category && category !== 'все') {
        filter.category = category;
    }
    const designs = await Design.find(filter).populate('author', 'username').sort({ ordersCount: -1, createdAt: -1 });
    res.json(designs);
});

router.get('/categories', (req, res) => {
    const categories = ['все', 'животные', 'шутки', 'машины', 'природа', 'абстракция', 'еда', 'спорт', 'музыка'];
    res.json(categories);
});

router.get('/:id', async (req, res) => {
    const design = await Design.findById(req.params.id).populate('author');
    if (!design || design.status !== 'approved') return res.status(404).json({ error: 'Не найден' });
    res.json(design);
});

router.post('/', isAuthApi, upload.single('print'), async (req, res) => {
    try {
        const { type, title, category } = req.body;
        if (!req.file) return res.status(400).json({ error: 'Файл не загружен' });
        if (!title || !category) return res.status(400).json({ error: 'Укажите название и категорию' });
        
        const design = new Design({
            author: req.session.userId,
            imageUrl: '/uploads/' + req.file.filename,
            type,
            title,
            category,
            description: '100% хлопок, высокое качество, принт устойчив к стирке.'
        });
        await design.save();
        res.json({ success: true, design });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

router.delete('/:id', isAuthApi, async (req, res) => {
    const design = await Design.findById(req.params.id);
    if (!design) return res.status(404).json({ error: 'Не найден' });
    if (design.author.toString() !== req.session.userId && req.session.userRole !== 'admin') {
        return res.status(403).json({ error: 'Нет прав' });
    }
    if (design.status !== 'pending' && req.session.userRole !== 'admin') {
        return res.status(400).json({ error: 'Нельзя удалить одобренный дизайн' });
    }
    await Design.findByIdAndDelete(req.params.id);
    res.json({ success: true });
});

module.exports = router;