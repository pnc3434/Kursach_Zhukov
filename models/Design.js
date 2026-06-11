const mongoose = require('mongoose');

function generateArticle() {
    return 'ART' + Date.now().toString(36) + Math.random().toString(36).substr(2, 6).toUpperCase();
}

const DesignSchema = new mongoose.Schema({
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    imageUrl: { type: String, required: true },
    type: { type: String, enum: ['tshirt', 'hoodie'], required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    createdAt: { type: Date, default: Date.now },
    price: { type: Number },
    article: { type: String, unique: true, required: true, default: generateArticle },
    title: { type: String, required: true },
    category: { type: String, enum: ['животные', 'шутки', 'машины', 'природа', 'абстракция', 'еда', 'спорт', 'музыка'], required: true },
    description: { type: String, default: '100% хлопок, высокое качество, принт устойчив к стирке. Модель сидит по размеру, рекомендуется брать ваш обычный размер.' },
    ordersCount: { type: Number, default: 0 }
});

DesignSchema.pre('save', function(next) {
    if (this.isNew || this.isModified('type')) {
        this.price = this.type === 'tshirt' ? 1500 : 4000;
    }
    next();
});

module.exports = mongoose.model('Design', DesignSchema);