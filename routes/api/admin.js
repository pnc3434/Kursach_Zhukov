const router = require('express').Router();
const { isAdminApi } = require('../../middleware/auth');
const Design = require('../../models/Design');
const Transaction = require('../../models/Transaction');

// Модерация новых дизайнов
router.get('/moderate', isAdminApi, async (req, res) => {
    const designs = await Design.find({ status: 'pending' }).populate('author');
    res.json(designs);
});

router.post('/moderate/:id/:action', isAdminApi, async (req, res) => {
    const { id, action } = req.params;
    const status = action === 'approve' ? 'approved' : 'rejected';
    await Design.findByIdAndUpdate(id, { status });
    res.json({ success: true });
});

// Поиск и удаление любых дизайнов (для админа)
router.get('/search', isAdminApi, async (req, res) => {
    const { q, category } = req.query;
    let filter = {};
    if (q) {
        filter.$or = [
            { title: { $regex: q, $options: 'i' } },
            { article: { $regex: q, $options: 'i' } }
        ];
    }
    if (category && category !== 'все') {
        filter.category = category;
    }
    const designs = await Design.find(filter).populate('author');
    res.json(designs);
});

router.delete('/designs/:id', isAdminApi, async (req, res) => {
    await Design.findByIdAndDelete(req.params.id);
    res.json({ success: true });
});

// Выводы средств
router.get('/withdrawals', isAdminApi, async (req, res) => {
    const withdrawals = await Transaction.find({ type: 'withdrawal', status: 'pending' }).populate('user');
    res.json(withdrawals);
});

router.post('/withdrawals/:id/complete', isAdminApi, async (req, res) => {
    await Transaction.findByIdAndUpdate(req.params.id, { status: 'completed' });
    res.json({ success: true });
});

router.get('/categories', isAdminApi, (req, res) => {
    const categories = ['все', 'животные', 'шутки', 'машины', 'природа', 'абстракция', 'еда', 'спорт', 'музыка'];
    res.json(categories);
});

module.exports = router;