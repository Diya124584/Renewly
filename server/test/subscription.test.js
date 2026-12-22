import test from 'node:test';
import assert from 'node:assert/strict';
import { describe, it, beforeEach, afterEach } from 'node:test';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import supertest from 'supertest';

// Set env before importing app
process.env.JWT_SECRET = 'test-secret-key';
process.env.GEMINI_API_KEY = 'fake-gemini-api-key';
process.env.CLIENT_URL = 'http://localhost:5173';

import { app } from '../src/app.js';
import { User, Subscription } from '../src/models.js';

let mongoServer;
let request;

beforeEach(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
  request = supertest(app);
});

afterEach(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongoServer.stop();
});

describe('Authentication', () => {
  it('registers a new user and returns a token', async () => {
    const res = await request.post('/api/auth/register').send({ email: 'user1@test.com', password: 'password123' });
    assert.strictEqual(res.status, 201);
    assert.ok(res.body.token);
  });

  it('logs in with correct credentials', async () => {
    await request.post('/api/auth/register').send({ email: 'user1@test.com', password: 'password123' });
    const res = await request.post('/api/auth/login').send({ email: 'user1@test.com', password: 'password123' });
    assert.strictEqual(res.status, 200);
    assert.ok(res.body.token);
  });

  it('rejects wrong password with 401', async () => {
    await request.post('/api/auth/register').send({ email: 'user1@test.com', password: 'password123' });
    const res = await request.post('/api/auth/login').send({ email: 'user1@test.com', password: 'wrongpassword' });
    assert.strictEqual(res.status, 401);
    assert.ok(res.body.error);
  });
});

describe('Subscription CRUD', () => {
  let userToken, otherUserToken, subscriptionId;

  beforeEach(async () => {
    // Register two users
    const u1 = await request.post('/api/auth/register').send({ email: 'user1@test.com', password: 'password123' });
    const u2 = await request.post('/api/auth/register').send({ email: 'user2@test.com', password: 'password123' });
    userToken = u1.body.token;
    otherUserToken = u2.body.token;

    // Create subscription as user1
    const subRes = await request.post('/api/subscriptions')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        name: 'Netflix',
        price: 199,
        currency: 'INR',
        cycle: 'monthly',
        nextDate: '2027-06-01',
        remindDays: 3
      });
    subscriptionId = subRes.body._id;
  });

  it('creates a subscription for the logged-in user', async () => {
    assert.ok(subscriptionId);
    const subs = await Subscription.find({ owner: { $exists: true } });
    assert.strictEqual(subs.length, 1);
    assert.strictEqual(subs[0].name, 'Netflix');
    assert.strictEqual(subs[0].price, 199);
  });

  it('rejects a subscription with price of 0', async () => {
    const res = await request.post('/api/subscriptions')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Free Trial', price: 0, currency: 'INR', cycle: 'monthly', nextDate: '2027-06-01', remindDays: 3 });
    assert.strictEqual(res.status, 400);
  });

  it('prevents a second user from editing another user\'s subscription (returns 404)', async () => {
    const res = await request.patch(`/api/subscriptions/${subscriptionId}`)
      .set('Authorization', `Bearer ${otherUserToken}`)
      .send({ name: 'Hacked' });
    assert.strictEqual(res.status, 404);
  });

  it('prevents a second user from deleting another user\'s subscription (returns 404)', async () => {
    const res = await request.post(`/api/subscriptions/${subscriptionId}/delete`)
      .set('Authorization', `Bearer ${otherUserToken}`);
    assert.strictEqual(res.status, 404);
  });
});