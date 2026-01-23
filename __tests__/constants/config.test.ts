/**
 * @format
 * Unit tests for config constants
 */

import {
  TIMEOUTS,
  ANIMATION_DURATION,
  RECENTLY_ONBOARDED_THRESHOLD,
  STORAGE_KEYS,
  FEEDBACK_LIMITS,
} from '../../src/constants/config';

describe('Config Constants', () => {
  describe('TIMEOUTS', () => {
    it('should have all required timeout values', () => {
      expect(TIMEOUTS.ONBOARDING_REPLY).toBe(10000);
      expect(TIMEOUTS.SOCKET_CONNECTION_CHECK).toBe(500);
      expect(TIMEOUTS.SOCKET_CONNECTION_MAX_ATTEMPTS).toBe(10);
      expect(TIMEOUTS.SOCKET_CONNECTION_OVERALL).toBe(4000);
      expect(TIMEOUTS.FEEDBACK_REPLY).toBe(10000);
    });

    it('should have positive timeout values', () => {
      Object.values(TIMEOUTS).forEach((timeout) => {
        expect(timeout).toBeGreaterThan(0);
      });
    });
  });

  describe('ANIMATION_DURATION', () => {
    it('should have all required animation durations', () => {
      expect(ANIMATION_DURATION.SHORT).toBe(200);
      expect(ANIMATION_DURATION.MEDIUM).toBe(300);
      expect(ANIMATION_DURATION.LONG).toBe(500);
    });

    it('should have durations in ascending order', () => {
      expect(ANIMATION_DURATION.SHORT).toBeLessThan(ANIMATION_DURATION.MEDIUM);
      expect(ANIMATION_DURATION.MEDIUM).toBeLessThan(ANIMATION_DURATION.LONG);
    });
  });

  describe('RECENTLY_ONBOARDED_THRESHOLD', () => {
    it('should be 5 minutes in milliseconds', () => {
      expect(RECENTLY_ONBOARDED_THRESHOLD).toBe(5 * 60 * 1000);
    });
  });

  describe('STORAGE_KEYS', () => {
    it('should have bottom sheet shown key', () => {
      expect(STORAGE_KEYS.BOTTOM_SHEET_SHOWN).toBe('@rizon:bottomSheetShown');
    });

    it('should have proper prefix', () => {
      expect(STORAGE_KEYS.BOTTOM_SHEET_SHOWN).toMatch(/^@rizon:/);
    });
  });

  describe('FEEDBACK_LIMITS', () => {
    it('should have max and min length', () => {
      expect(FEEDBACK_LIMITS.MAX_LENGTH).toBe(1000);
      expect(FEEDBACK_LIMITS.MIN_LENGTH).toBe(1);
    });

    it('should have max greater than min', () => {
      expect(FEEDBACK_LIMITS.MAX_LENGTH).toBeGreaterThan(FEEDBACK_LIMITS.MIN_LENGTH);
    });
  });
});
