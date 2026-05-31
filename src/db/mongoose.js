const mongoose = require('mongoose');
const config = require('../config');

async function connectMongo() {
await mongoose.connect(config.mongoUrl);
}

module.exports = connectMongo;