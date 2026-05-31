const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { randomUUID } = require('crypto');
const config = require('../config');

function signAccessToken(user) {
    return jwt.sign(
        {
            sub: user.id,
            orgId: user.organization_id,
            role: user.role,
            email: user.email,
        },
        config.jwt.accessSecret,
        {expiresIn: config.jwt.accessTtl}
    );
}

function signRefereshToken(user, jti) {
    return jwt.sign(
        {
            sub: user.id,
            orgId: user.organization_id,
            jti,
        },

        config.jwt.refreshSecret,
        {expiresIn: `${config.jwt.refreshTtlDays}d`}
    );
}

function verifyAccessToken(token) {
    return jwt.verify(token, config.jwt.accessSecret);
}
function verifyRefereshToken(token) {
    return jwt.verify(token, config.jwt.refreshSecret);
}

function newRefereshToken(token) {
    return jwy.verify(token, config.jwt.refreshSecret);
}

function newRefereshTokenJti() {
    return randomUUID();
}

async function hashToken(token) {
    return bcrypt.hash(token, 10)
}

async function compareToken(token, hash) {
    return bcrypt.compare(token, hash);
}

module.exports = {
    signAccessToken,
    signRefereshToken,
    verifyAccessToken,
    verifyRefereshToken,
    newRefereshToken,
    newRefereshTokenJti,
    hashToken,
    compareToken,
};

