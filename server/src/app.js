
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { rateLimit } from 'express-rate-limit';
import { auth, requireAuth } from './auth.js';
import { Subscription } from './models.js';
import { nextRenewal, todayIso } from './dates.js';
import { scanGmail } from './gmail.js';

export const app = express();

if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// Allow both local development and the deployed Vercel frontend.
const allowedOrigins = [
  'http://localhost:5173',
  process.env.CLIENT_URL
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins
}));

app.use(express.json({ limit: '20kb' }));

const limit = (max) => rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: max,
  message: { error: 'Too many attempts. Try again later.' }
});

app.use('/api/auth', limit(20), auth);
app.use('/api', requireAuth);

const normalize = (value = '') =>
  String(value).toLowerCase().replace(/[^a-z0-9]/g, '');

const EDITABLE = [
  'name',
  'price',
  'currency',
  'cycle',
  'nextDate',
  'isTrial',
  'remindDays'
];

const findOwned = async (id, userId) =>
  mongoose.isValidObjectId(id)
    ? Subscription.findOne({ _id: id, owner: userId })
    : null;

const pick = (body = {}) =>
  Object.fromEntries(
    EDITABLE
      .filter((key) => key in body)
      .map((key) => [key, body[key]])
  );

app.get('/api/subscriptions', async (req, res) => {
  const subs = await Subscription.find({
    owner: req.userId
  }).sort({ nextDate: 1 }).lean();

  const today = todayIso();

  res.json(subs.map((s) => (
    s.status === 'active' && !s.isTrial && s.nextDate < today
      ? {
          ...s,
          nextDate: nextRenewal(s.nextDate, s.cycle, today)
        }
      : s
  )));
});

app.post('/api/subscriptions', async (req, res) => {
  res.status(201).json(
    await Subscription.create({
      owner: req.userId,
      ...pick(req.body)
    })
  );
});

app.patch('/api/subscriptions/:id', async (req, res) => {
  const sub = await findOwned(req.params.id, req.userId);

  if (!sub) {
    return res.status(404).json({
      error: 'Subscription not found'
    });
  }

  sub.set(pick(req.body));
  res.json(await sub.save());
});

app.post('/api/subscriptions/:id/:action', async (req, res) => {
  const sub = await findOwned(req.params.id, req.userId);

  if (!sub) {
    return res.status(404).json({
      error: 'Subscription not found'
    });
  }

  switch (req.params.action) {
    case 'delete':
      await sub.deleteOne();
      return res.json({ ok: true });

    case 'cancel':
      sub.status = 'cancelled';
      sub.saved = sub.isTrial ? sub.price : 0;
      break;

    case 'keep':
      sub.isTrial = false;
      break;

    default:
      return res.status(400).json({
        error: 'Unknown action'
      });
  }

  res.json(await sub.save());
});

app.post('/api/gmail/scan', limit(10), async (req, res) => {
  if (typeof req.body?.token !== 'string') {
    return res.status(400).json({
      error: 'Connect Gmail first'
    });
  }

  const found = await scanGmail(req.body.token);

  const existing = await Subscription.find({
    owner: req.userId,
    status: 'active'
  }).select('name');

  const existingNames = new Set(
    existing.map((s) => normalize(s.name))
  );

  res.json(
    found.filter((item) => !existingNames.has(normalize(item.name)))
  );
});

app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: Object.values(err.errors)
        .map((e) => e.message)
        .join('. ')
    });
  }

  console.error(err.message);

  res.status(err.status || 500).json({
    error: err.status
      ? err.message
      : 'Something went wrong'
  });
});
