import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidContactChannel, validateBookingForm } from './booking';

test('isValidContactChannel accepts valid Indian phone numbers and email addresses', () => {
  assert.equal(isValidContactChannel('+91 91743 95148'), true);
  assert.equal(isValidContactChannel('9174395148'), true);
  assert.equal(isValidContactChannel('founder@clipzostudio.in'), true);
  assert.equal(isValidContactChannel('12345'), false);
  assert.equal(isValidContactChannel('not-an-email'), false);
  assert.equal(isValidContactChannel(''), false);
});

test('validateBookingForm rejects empty name or invalid contact', () => {
  const result = validateBookingForm({
    name: ' ',
    contact: 'abc',
    city: 'Indore',
    projectType: 'Reel Production & Events',
    notes: '',
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.name);
  assert.ok(result.errors.contact);
});

test('validateBookingForm passes valid submission payload', () => {
  const result = validateBookingForm({
    name: 'Aarav Sharma',
    contact: '+91 98765 43210',
    city: 'Bhopal',
    projectType: 'Brand Identity & Design',
    notes: 'Launching D2C skincare brand in Q2.',
  });
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
});
