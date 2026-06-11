const router = require('express').Router();
const { isAuthApi } = require('../../middleware/auth');
const User = require('../../models/User');
const Design = require('../../models/Design');
const Order = require('../../models/Order');
const Transaction = require('../../models/Transaction');

router.get('/data', isAuthApi, async (req, res) => {
    const user = await User.findById(req.session.userId).select('-password');
    const designs = await Design.find({ author: req.session.userId });
    const orders = await Order.find({ user: req.session.userId }).populate('design');
    const transactions = await Transaction.find({ user: req.session.userId });
    res.json({ user, designs, orders, transactions });
});

router.post('/withdraw', isAuthApi, async (req, res) => {
    const { amount } = req.body;
    const user = await User.findById(req.session.userId);
    if (amount <= 0 || amount > user.balance) return res.status(400).json({ error: 'Недостаточно средств' });
    await User.findByIdAndUpdate(req.session.userId, { $inc: { balance: -amount } });
    await new Transaction({ user: req.session.userId, amount, type: 'withdrawal', status: 'pending' }).save();
    res.json({ success: true });
});

module.exports = router;