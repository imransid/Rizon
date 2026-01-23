/**
 * @format
 * Unit tests for FeedbackViewModel
 */

import { renderHook, act, waitFor } from '@testing-library/react-hooks';
import { useFeedbackViewModel } from '../../src/viewmodels/FeedbackViewModel';
import { apiService } from '../../src/services/ApiService';

// Mock ApiService
jest.mock('../../src/services/ApiService', () => ({
  apiService: {
    sendFeedback: jest.fn(),
  },
}));

// Mock logger
jest.mock('../../src/utils/logger', () => ({
  logger: {
    debug: jest.fn(),
    error: jest.fn(),
  },
}));

describe('FeedbackViewModel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    // Clean up any pending timers if using fake timers
    if (jest.isMockFunction(setTimeout)) {
      try {
        jest.runOnlyPendingTimers();
      } catch (e) {
        // Ignore errors
      }
    }
    jest.useFakeTimers();
  });

  describe('initial state', () => {
    it('should initialize with empty feedback', () => {
      const { result } = renderHook(() => useFeedbackViewModel('user-123'));

      expect(result.current.feedback).toBe('');
      expect(result.current.isSubmitting).toBe(false);
      expect(result.current.submitStatus).toEqual({
        loading: false,
        success: false,
        error: null,
      });
    });

    it('should reset feedback when userId changes', () => {
      const { result, rerender } = renderHook(
        ({ userId }) => useFeedbackViewModel(userId),
        {
          initialProps: { userId: 'user-123' },
        }
      );

      act(() => {
        result.current.updateFeedback('Some feedback');
      });

      expect(result.current.feedback).toBe('Some feedback');

      rerender({ userId: 'user-456' });

      expect(result.current.feedback).toBe('');
      expect(result.current.isSubmitting).toBe(false);
    });
  });

  describe('updateFeedback', () => {
    it('should update feedback text', () => {
      const { result } = renderHook(() => useFeedbackViewModel('user-123'));

      act(() => {
        result.current.updateFeedback('Great app!');
      });

      expect(result.current.feedback).toBe('Great app!');
    });

    it('should handle non-string input safely', () => {
      const { result } = renderHook(() => useFeedbackViewModel('user-123'));

      act(() => {
        // @ts-ignore - testing edge case
        result.current.updateFeedback(null);
      });

      expect(result.current.feedback).toBe('');
    });

    it('should handle empty string', () => {
      const { result } = renderHook(() => useFeedbackViewModel('user-123'));

      act(() => {
        result.current.updateFeedback('');
      });

      expect(result.current.feedback).toBe('');
    });
  });

  describe('resetFeedback', () => {
    it('should reset all feedback state', () => {
      const { result } = renderHook(() => useFeedbackViewModel('user-123'));

      act(() => {
        result.current.updateFeedback('Some feedback');
      });

      act(() => {
        result.current.resetFeedback();
      });

      expect(result.current.feedback).toBe('');
      expect(result.current.isSubmitting).toBe(false);
      expect(result.current.submitStatus).toEqual({
        loading: false,
        success: false,
        error: null,
      });
    });
  });

  describe('submitFeedback', () => {
    it('should submit feedback successfully', async () => {
      const mockResponse = {
        success: true,
        message: 'Feedback received',
        feedbackId: 'feedback-123',
      };

      (apiService.sendFeedback as jest.Mock).mockResolvedValueOnce(mockResponse);

      const { result } = renderHook(() => useFeedbackViewModel('user-123'));

      act(() => {
        result.current.updateFeedback('Great app!');
      });

      let submitResult: boolean;
      await act(async () => {
        submitResult = await result.current.submitFeedback();
      });

      expect(submitResult!).toBe(true);
      expect(apiService.sendFeedback).toHaveBeenCalledWith('Great app!', 'user-123');
      expect(result.current.feedback).toBe('');
      expect(result.current.isSubmitting).toBe(false);
      expect(result.current.submitStatus.success).toBe(true);
    });

    it('should not submit if feedback is empty', async () => {
      const { result } = renderHook(() => useFeedbackViewModel('user-123'));

      await act(async () => {
        const submitResult = await result.current.submitFeedback();
        expect(submitResult).toBe(false);
      });

      expect(apiService.sendFeedback).not.toHaveBeenCalled();
    });

    it('should not submit if userId is null', async () => {
      const { result } = renderHook(() => useFeedbackViewModel(null));

      act(() => {
        result.current.updateFeedback('Some feedback');
      });

      await act(async () => {
        const submitResult = await result.current.submitFeedback();
        expect(submitResult).toBe(false);
      });

      expect(apiService.sendFeedback).not.toHaveBeenCalled();
    });

    it('should not submit if already submitting', async () => {
      jest.useRealTimers();
      
      const mockResponse = { success: true, message: 'Success' };
      let resolveFirst: (value: any) => void;
      const firstPromise = new Promise((resolve) => {
        resolveFirst = resolve;
      });
      
      (apiService.sendFeedback as jest.Mock).mockImplementationOnce(
        () => firstPromise
      );

      const { result, waitForNextUpdate } = renderHook(() => useFeedbackViewModel('user-123'));

      act(() => {
        result.current.updateFeedback('Some feedback');
      });

      // Start submission (don't await it)
      act(() => {
        result.current.submitFeedback();
      });

      // Wait for isSubmitting to be set to true
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 10));
      });

      // Verify isSubmitting is true
      expect(result.current.isSubmitting).toBe(true);

      // Try to submit again while first is in progress
      await act(async () => {
        const submitResult = await result.current.submitFeedback();
        expect(submitResult).toBe(false);
      });

      // Resolve the first promise
      await act(async () => {
        resolveFirst!(mockResponse);
        await new Promise(resolve => setTimeout(resolve, 10));
      });
      
      jest.useFakeTimers();
    });

    it('should handle submission error', async () => {
      jest.useRealTimers();
      
      const error = new Error('Network error');
      (apiService.sendFeedback as jest.Mock).mockRejectedValueOnce(error);

      const { result } = renderHook(() => useFeedbackViewModel('user-123'));

      if (!result.current) {
        // Wait for hook to initialize
        await act(async () => {
          await new Promise(resolve => setTimeout(resolve, 0));
        });
      }

      expect(result.current).toBeDefined();

      act(() => {
        result.current.updateFeedback('Some feedback');
      });

      await act(async () => {
        const submitResult = await result.current.submitFeedback();
        expect(submitResult).toBe(false);
      });

      expect(result.current.isSubmitting).toBe(false);
      expect(result.current.submitStatus.error).toBe('Network error');
      expect(result.current.submitStatus.success).toBe(false);
      
      jest.useFakeTimers();
    });

    it('should trim feedback before submitting', async () => {
      jest.useRealTimers();
      
      const mockResponse = { success: true, message: 'Success' };
      (apiService.sendFeedback as jest.Mock).mockResolvedValueOnce(mockResponse);

      const { result } = renderHook(() => useFeedbackViewModel('user-123'));

      if (!result.current) {
        // Wait for hook to initialize
        await act(async () => {
          await new Promise(resolve => setTimeout(resolve, 0));
        });
      }

      expect(result.current).toBeDefined();

      act(() => {
        result.current.updateFeedback('  Trimmed feedback  ');
      });

      await act(async () => {
        await result.current.submitFeedback();
      });

      expect(apiService.sendFeedback).toHaveBeenCalledWith('Trimmed feedback', 'user-123');
      
      jest.useFakeTimers();
    });
  });

  describe('canSubmit', () => {
    it('should return true when feedback is valid and not submitting', () => {
      const { result } = renderHook(() => useFeedbackViewModel('user-123'));

      // Hook should be ready immediately
      expect(result.current).toBeDefined();

      act(() => {
        result.current.updateFeedback('Valid feedback');
      });

      expect(result.current.canSubmit()).toBe(true);
    });

    it('should return false when feedback is empty', () => {
      const { result } = renderHook(() => useFeedbackViewModel('user-123'));

      // Hook should be ready immediately
      expect(result.current).toBeDefined();
      expect(result.current.canSubmit()).toBe(false);
    });

    it('should return false when userId is null', () => {
      const { result } = renderHook(() => useFeedbackViewModel(null));

      // Hook should be ready immediately
      expect(result.current).toBeDefined();

      act(() => {
        result.current.updateFeedback('Some feedback');
      });

      expect(result.current.canSubmit()).toBe(false);
    });

    it('should return false when submitting', async () => {
      jest.useRealTimers();
      
      const { result } = renderHook(() => useFeedbackViewModel('user-123'));

      if (!result.current) {
        // Wait for hook to initialize
        await act(async () => {
          await new Promise(resolve => setTimeout(resolve, 0));
        });
      }

      expect(result.current).toBeDefined();

      act(() => {
        result.current.updateFeedback('Some feedback');
      });

      const mockResponse = { success: true, message: 'Success' };
      (apiService.sendFeedback as jest.Mock).mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve(mockResponse), 50))
      );

      act(() => {
        result.current.submitFeedback();
      });

      // Wait a bit for isSubmitting to be set
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 10));
      });

      expect(result.current.canSubmit()).toBe(false);
      
      jest.useFakeTimers();
    });
  });
});
