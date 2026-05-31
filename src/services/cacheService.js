const redis = require('../db/redis');

function listKey(orgId, query) {
    const {requester, assigne, status, priority, page, limit} = query;
    return `tasks:list:${orgId}:${requester}:${assigne || 'any'}:${status || 'any'}:${priority || 'any'}:${page || 'any'}:${limit || 'any'}`;
}

async function getCached(key) {
    const payload = await redis.get(key);
    return payload ? JSON.parse(payload) : null;
}

async function setCached(orgId, key, value, ttlSeconds = 120) {
    await redis.setEx(key, ttlSeconds, JSON.stringify(value));
    await redis.sAdd(`tasks:orgKeys: ${orgId}`, key);
}

async function invalidateOrgTaskCache(orgId) {
    const setkey = `tasks:orgKeys: ${orgId}`;
    const keys = await redis.sMembers(setkey);
    if(keys.length) {
        await redis.del(keys);
    } 
    await redis.del(setkey);
}

module.exports = {listKey, getCached, setCached, invalidateOrgTaskCache};