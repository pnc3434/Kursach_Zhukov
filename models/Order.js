const mongoose = require('mongoose');
const OrderSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    design: { type: mongoose.Schema.Types.ObjectId, ref: 'Design', default: null },
    customImage: { type: String, default: null },
    type: { type: String, enum: ['tshirt', 'hoodie'], required: true },
    total: { type: Number, required: true },
    status: { type: String, default: 'paid' },
    authorCommission: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Order', OrderSchema);