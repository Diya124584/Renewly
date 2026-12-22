import mongoose from 'mongoose';

const { Schema, model } = mongoose;

export const User = model('User', new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
}));

const isRealDate = (value) => {
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value; // rejects 2027-02-31
};

export const Subscription = model('Subscription', new Schema({
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 60 },
  price: { type: Number, required: true, min: [0.01, 'Price must be above 0'] },
  currency: { type: String, default: 'INR', enum: ['INR', 'USD', 'EUR', 'GBP', 'CAD', 'AUD', 'SGD'] },
  cycle: { type: String, enum: ['weekly', 'monthly', 'quarterly', 'yearly'], default: 'monthly' },
  nextDate: {
    type: String,
    required: true,
    match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must look like 2027-01-31'],
    validate: { validator: isRealDate, message: 'That date does not exist' },
  },
  isTrial: { type: Boolean, default: false },
  remindDays: { type: Number, default: 3, min: 0, max: 30, validate: Number.isInteger },
  status: { type: String, enum: ['active', 'cancelled'], default: 'active' },
  saved: { type: Number, default: 0 },
}, { timestamps: true }));