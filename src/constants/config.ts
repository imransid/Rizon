/**
 * Application constants and configuration
 */

// Timeouts
export const TIMEOUTS = {
  ONBOARDING_REPLY: 10000, // 10 seconds
  SOCKET_CONNECTION_CHECK: 500, // 500ms
  SOCKET_CONNECTION_MAX_ATTEMPTS: 10,
  SOCKET_CONNECTION_OVERALL: 4000, // 4 seconds
  FEEDBACK_REPLY: 10000, // 10 seconds
} as const;

// Animation durations
export const ANIMATION_DURATION = {
  SHORT: 200,
  MEDIUM: 300,
  LONG: 500,
} as const;

// Recently onboarded threshold (5 minutes in milliseconds)
export const RECENTLY_ONBOARDED_THRESHOLD = 5 * 60 * 1000;

// AsyncStorage keys
export const STORAGE_KEYS = {
  BOTTOM_SHEET_SHOWN: '@rizon:bottomSheetShown',
} as const;

// User feedback limits
export const FEEDBACK_LIMITS = {
  MAX_LENGTH: 1000,
  MIN_LENGTH: 1,
} as const;
