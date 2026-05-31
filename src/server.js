const app = require("./app");
const config = require("./config");
const connectMongo = require("./db/mongoose");
const redis = require("./db/redis");

async function start() {
        console.log("1. Connecting MongoDB...");
    await connectMongo();
    console.log("2. MongoDB connected");

    console.log("3. Connecting Redis...");

    if(!redis.isOpen) {
        await redis.connect();
    } 
console.log("4. Redis connected");

    app.listen(config.port, () => {
        console.log(`API listening on port ${config.port}`);
    });
}

start().catch((err) => {
    console.error('Failed to start app:', err);
    process.exit(1);
})