const { createClient } = require('redis');
const config = require('../config');

const redis = createClient({ url: config.redisUrl });
redis.on('error', (err) => {
console.error('Redis error:', err.message);
});

module.exports = redis;