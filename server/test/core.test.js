import test from 'node:test';
import assert from 'node:assert/strict';
import { nextRenewal } from '../src/dates.js';

test('keeps month ends valid', () => {
  assert.equal(nextRenewal('2027-01-31', 'monthly', '2027-02-01'), '2027-02-28');
  assert.equal(nextRenewal('2027-01-31', 'monthly', '2027-03-01'), '2027-03-31');
});

test('quarterly moves three months', () => {
  assert.equal(nextRenewal('2027-01-15', 'quarterly', '2027-01-16'), '2027-04-15');
});

test('weekly moves seven days', () => {
  assert.equal(nextRenewal('2027-01-01', 'weekly', '2027-01-02'), '2027-01-08');
});

test('a future date is unchanged', () => {
  assert.equal(nextRenewal('2027-06-01', 'yearly', '2027-01-01'), '2027-06-01');
});