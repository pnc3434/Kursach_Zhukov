require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');
const mongoose = require('./config/db');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public')); 

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 1000 * 60 * 60 * 24 }
}));

app.use((req, res, next) => {
    if (!req.session.cart) req.session.cart = [];
    next();
});

const pagesRouter = require('./routes/pages');
app.use('/', pagesRouter);

app.use('/api/auth', require('./routes/api/auth'));
app.use('/api/designs', require('./routes/api/designs'));
app.use('/api/cart', require('./routes/api/cart'));
app.use('/api/orders', require('./routes/api/orders'));
app.use('/api/cabinet', require('./routes/api/cabinet'));
app.use('/api/admin', require('./routes/api/admin'));

const User = require('./models/User');
(async () => {
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
        await new User({ username: 'admin', email: 'admin@print.com', password: 'admin123', role: 'admin' }).save();
        console.log('Админ создан: admin / admin123');
    }
})();

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Сервер: http://localhost:${PORT}`));