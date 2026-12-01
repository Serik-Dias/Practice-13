import { describe, expect, it } from 'vitest';
import { checkAvailability } from './availability.js';
import { BOOKINGS, MESSAGES } from './contract.js';

const form = (startTime, duration, blocked = false) => ({ startTime, duration, blocked });

describe('Issue #2 — regression tests for duration feedback (Issue #1)', () => {
  it('R1 121 minutes is rejected with a specific message that names the limit and the value', () => {
    const result = checkAvailability(form('11:00', '121'));
    expect(result.status).toBe('invalid');
    expect(result.reasonCode).toBe('INVALID_DURATION');
    expect(result.message).toBe('121 minutes is too long. Choose a duration of 120 minutes or less.');
  });
  it('R2 120 minutes is still accepted (AC2 boundary)', () => {
    expect(checkAvailability(form('12:00', '120')).reasonCode).toBe('AVAILABLE');
  });
  it('R3 0 minutes keeps the general duration message', () => {
    const result = checkAvailability(form('11:00', '0'));
    expect(result.reasonCode).toBe('INVALID_DURATION');
    expect(result.message).toBe(MESSAGES.INVALID_DURATION);
  });
  it('R4 past start with 121 minutes reports INVALID_DURATION first (check order unchanged)', () => {
    expect(checkAvailability(form('08:00', '121')).reasonCode).toBe('INVALID_DURATION');
  });
  it('R5 overlap, blocked and adjacent decisions are unchanged', () => {
    expect(checkAvailability(form('10:30', '60')).reasonCode).toBe('OVERLAP');
    expect(checkAvailability(form('11:00', '60', true)).reasonCode).toBe('BLOCKED');
    expect(checkAvailability(form('11:00', '30')).reasonCode).toBe('AVAILABLE');
  });
  it('R6 bookings stay unchanged after all checks (AC5)', () => {
    const before = structuredClone(BOOKINGS);
    ['121', '120', '0'].forEach(d => checkAvailability(form('11:00', d)));
    expect(BOOKINGS).toEqual(before);
  });
});
