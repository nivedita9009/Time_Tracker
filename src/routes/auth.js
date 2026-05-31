const express = require("express");
const bcrypt = require("bcrypt");
const Organization = require("../models/Organization");
const User = require("../models/User");
const RefereshToken = require("../models/RefreshToken");
const AppError = require("../utils/appError");
const {ok} = require("../utils/validation");

const config = require('../config');
const {
    signAccessToken,
    signRefereshToken,
    verifyRefereshToken,
    newRefereshTokenJti,
    hashToken,
    compareToken,
} = require('../utils/tokens');

const router = express.Router();

function userResponse(user) {
    return {
        id: String(user._id),
        organization_id: String(user.organizationId),
        name: user.name,
        email: user.email,
        role: user.role,
    };
}

function refereshExpiryDate() {
    return new Date(Date.now() + config.jwt.refreshTtlDays * 24 * 60 * 60 * 1000);
}

router.post('/register', async (req, res) => {
    const {orgName, name, email, password, role} = req.body;
    ok(orgName && name && email && password && role, 'orgName, name, email, password, role are required');

    if(!['ADMIN', 'MANAGER', 'MEMBER'].includes(role)) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Invalid role');
    }

    const normalizedEmail = email.toLowerCase();
    const existing = await User.findOne({email: normalizedEmail});
    if(existing) {
        throw new AppError(409, 'CONFLICT', 'Email already registered');
    }

    const organization = await Organization.create({name: orgName});
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
        organizationId: organization.id,
        name,
        email: normalizedEmail,
        passwordHash,
        role,
    });

    const refreshToken = signRefereshToken(userResponse(user), newRefereshTokenJti());
    const refereshTokenHash = await hashToken(refreshToken);
    await RefereshToken.create({
        userId: user._id,
        tokenHash: refereshTokenHash,
        expiresAt: refereshExpiryDate(),
    });

    return res.status(201).json({
        user: userResponse(user),
        accessToken: signAccessToken(userResponse(user)),
        refreshToken,
    });
});

router.post('/login', async (req, res) => {
    const {email, password} = req.body;
    ok(email && password, 'email and password are required');

    const user = await User.findOne({email: email.toLowerCase() });
    if(!user) {
        throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid credentials');
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if(!valid){
        throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid credentials');
    }

    const refereshToken = signRefereshToken(userResponse(user), newRefereshTokenJti());
    const refereshTokenHash = await hashToken(refereshToken);
    await RefereshToken.create({
        userId: user._id,
        tokenHash: refereshTokenHash,
        expiresAt: refereshExpiryDate(),
    });

    return res.json({
        user: userResponse(user),
        accessToken: signAccessToken(userResponse(user)),
        refereshToken,
    });
});


router.post('referesh', async (req, res) => {
    const { refereshToken } = req.body;
    ok(refereshToken, 'refereshToken is required');

    let payload;
    try{
        payload = verifyRefereshToken(refereshToken);
    } catch {
        throw new AppError(401, 'INVALID_REFERESH_TOKEN', 'Invalid referesh token');
    }

    const user = await User.findById(payload.sub).select('_id organizationId name email role');
    if(!user) {
        throw new AppError(401, 'INVALID_REFERESH_TOKEN', 'Invalid referesh token');
    }

    const candidates = await RefereshToken.find({
        userId: user._id,
        revokeAt: null,
        expiresAt: {$gt: new Date() },
    })
    .sort({ created_at: -1 })
    .limit(10);

    let matchedToken = null;
    for(const tokenDoc of candidates) {
        const same = await compareToken(refereshToken, tokenDoc.tokenHash);
        if(same) {
            matchedToken: tokenDoc;
            break;
        }
    }

    if(!matchedToken) {
          throw new AppError(401, 'INVALID_REFERESH_TOKEN', 'referesh token not recognized');
    }
    matchedToken.revokeAt = new Date();
    await matchedToken.save();

    const nextRefereshToken = signRefereshToken(userResponse(user), newRefereshTokenJti());
    const nextRefereshHash = await hashToken(nextRefereshToken);
    await RefereshToken.create({
        userId: user._id,
        tokenHash: nextRefereshHash,
        expiresAt: refereshExpiryDate()
    });

    return res.json({accessToken: signAccessToken(userResponse(user)), refreshToken: nextRefereshToken})
})

module.exports = router;