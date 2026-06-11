const mongoose = require('mongoose');
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB подключена'))
    .catch(err => console.log('Ошибка MongoDB:', err));
module.exports = mongoose;