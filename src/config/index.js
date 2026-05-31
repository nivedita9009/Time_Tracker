const dotenv = require('dotenv');
dotenv.config();

const config = {
env: process.env.NODE_ENV || 'development',
port: Number(process.env.PORT || 3000),
mongoUrl: process.env.MONGODB_URL || process.env.DATABASE_URL,
redisUrl: process.env.REDIS_URL,
jwt: {
accessSecret: process.env.JWT_ACCESS_SECRET,
refreshSecret: process.env.JWT_REFRESH_SECRET,
accessTtl: process.env.ACCESS_TOKEN_TTL || '15m',
refreshTtlDays: Number(process.env.REFRESH_TOKEN_TTL_DAYS || 7),
},
}
if (!config.mongoUrl || !config.jwt.accessSecret || !config.jwt.refreshSecret || !config.redisUrl) {
throw new Error('Missing required environment variables. Check .env');
}

module.exports = config;