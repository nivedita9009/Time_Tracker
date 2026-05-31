process.env.MONGODB_URL = 'mongodb://localhost:27017/fake';
process.env.REDIS_URL = 'redis://localhost:6379';
process.env.JW_ACCESS_SECRET = 'sample_access_token';
process.env.MONGODB_URL = 'just_for_checking_secret';


const request = require('supertest');
const express = require('express');
const {requireAuth, requireRole} = require('../src/middleware/auth');
const {errorHandler} = require('../src/middleware/errors');
const {signAccessToken} = require('../src/utils/tokens');
const expectCookies = require('supertest/lib/cookies');

describe('forbids member token on admin route', async() => {
    const token = signAccessToken({
        id: 'u1',
        organization_id: 'o1',
        role: 'MEMBER',
        email: 'm@example.com',
    });

    const response = await request(app)
    .get('/admin')
    .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(403);
    expect(response.body.code).toBe('FORBIDDEN');
});

