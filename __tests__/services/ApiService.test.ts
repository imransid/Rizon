/**
 * @format
 * Unit tests for ApiService
 */

import { apiService } from '../../src/services/ApiService';
import { RECENTLY_ONBOARDED_THRESHOLD } from '../../src/constants/config';

describe('ApiService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockClear();
  });

  describe('getUserData', () => {
    it('should fetch user data successfully', async () => {
      const mockUserData = {
        id: 'user-123',
        email: 'user-123@example.com',
        isOnboarded: true,
        onboardingCompletedAt: new Date().toISOString(),
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockUserData,
      });

      const result = await apiService.getUserData('user-123');

      expect(result).toEqual(mockUserData);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/users/user-123'),
        expect.objectContaining({
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        })
      );
    });

    it('should throw error when fetch fails', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      await expect(apiService.getUserData('user-123')).rejects.toThrow('Network error');
    });

    it('should throw error when response is not ok', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 404,
      });

      await expect(apiService.getUserData('user-123')).rejects.toThrow('HTTP error! status: 404');
    });
  });

  describe('isRecentlyOnboarded', () => {
    it('should return true if user was onboarded within threshold', () => {
      const recentTime = new Date(Date.now() - 2 * 60 * 1000).toISOString(); // 2 minutes ago
      expect(apiService.isRecentlyOnboarded(recentTime)).toBe(true);
    });

    it('should return false if user was onboarded beyond threshold', () => {
      const oldTime = new Date(Date.now() - RECENTLY_ONBOARDED_THRESHOLD - 1000).toISOString();
      expect(apiService.isRecentlyOnboarded(oldTime)).toBe(false);
    });

    it('should return false if onboardingCompletedAt is null', () => {
      expect(apiService.isRecentlyOnboarded(null)).toBe(false);
    });

    it('should return false if onboardingCompletedAt is empty string', () => {
      expect(apiService.isRecentlyOnboarded('')).toBe(false);
    });
  });

  describe('sendFeedback', () => {
    it('should send feedback successfully', async () => {
      const mockResponse = {
        success: true,
        message: 'Feedback received',
        feedbackId: 'feedback-123',
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await apiService.sendFeedback('Great app!', 'user-123');

      expect(result).toEqual(mockResponse);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/feedback'),
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: 'Great app!',
            userId: 'user-123',
          }),
        })
      );
    });

    it('should trim feedback message', async () => {
      const mockResponse = {
        success: true,
        message: 'Feedback received',
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      await apiService.sendFeedback('  Great app!  ', 'user-123');

      const callArgs = (global.fetch as jest.Mock).mock.calls[0][1];
      const body = JSON.parse(callArgs.body);
      expect(body.message).toBe('Great app!');
    });

    it('should throw error when fetch fails', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      await expect(apiService.sendFeedback('Feedback', 'user-123')).rejects.toThrow('Network error');
    });

    it('should throw error when response is not ok', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      await expect(apiService.sendFeedback('Feedback', 'user-123')).rejects.toThrow('HTTP error! status: 500');
    });
  });
});
