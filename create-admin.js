require('dotenv').config();
const mongoose = require('./config/db');
const User = require('./models/User');

async function createAdmin() {
    try {
        const existing = await User.findOne({ username: 'admin' });
        if (existing) {
            console.log('Админ уже существует:', existing.username);
            process.exit(0);
        }
        const admin = new User({
            username: 'admin',
            email: 'admin@print.com',
            password: 'admin123',
            role: 'admin'
        });
        await admin.save();
        console.log('Админ создан: admin / admin123');
        process.exit(0);
    } catch (err) {
        console.error('Ошибка создания админа:', err);
        process.exit(1);
    }
}
createAdmin();