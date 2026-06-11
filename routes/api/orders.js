const router = require('express').Router();
const Order = require('../../models/Order');
const Design = require('../../models/Design');
const User = require('../../models/User');
const { isAuthApi } = require('../../middleware/auth');

router.post('/create', isAuthApi, async (req, res) => {
    const cart = req.session.cart;
    if (!cart || cart.length === 0) return res.status(400).json({ error: 'Корзина пуста' });

    for (const item of cart) {
        let designId = null;
        let commission = 0;
        if (!item.isCustom && item.designId) {
            const design = await Design.findById(item.designId);
            if (design && design.status === 'approved') {
                designId = design._id;
                commission = item.price * 0.1;
                await User.findByIdAndUpdate(design.author, { $inc: { balance: commission } });
                await Design.findByIdAndUpdate(designId, { $inc: { ordersCount: 1 } });
            }
        }
        const order = new Order({
            user: req.session.userId,
            design: designId,
            customImage: item.isCustom ? item.imageUrl : null,
            type: item.type,
            total: item.price,
            authorCommission: commission,
            size: req.body.size || 'M'
        });
        await order.save();
    }
    req.session.cart = [];
    res.json({ success: true });
});

module.exports = router;