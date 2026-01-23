import { Platform } from 'react-native';
import { logger } from '../utils/logger';
import { RECENTLY_ONBOARDED_THRESHOLD } from '../constants/config';
import { RECENTLY_ONBOARDED_THRESHOLD } from '../constants/config';

/**
 * Service: ApiService
 * Manages HTTP API calls to the backend
 */

/** Dev override: set our machine IP (e.g. 'http://192.168.1.100:3000') when using a physical device. */
const DEV_API_URL_OVERRIDE: string | null = null;

class ApiService {
  private get BASE_URL(): string {
    if (!__DEV__) return 'https://our-production-server.com';
    if (DEV_API_URL_OVERRIDE) return DEV_API_URL_OVERRIDE;
    return Platform.OS === 'android'
      ? 'http://10.0.2.2:3000'
      : 'http://localhost:3000';
  }

  /**
   * Get user data from backend
   */
  async getUserData(userId: string): Promise<{
    id: string;
    email: string;
    isOnboarded: boolean;
    onboardingCompletedAt: string | null;
  }> {
    try {
      const response = await fetch(`${this.BASE_URL}/users/${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      logger.error('Error fetching user data:', error);
      throw error;
    }
  }

  /**
   * Check if user was recently onboarded (within last 5 minutes)
   */
  isRecentlyOnboarded(onboardingCompletedAt: string | null): boolean {
    if (!onboardingCompletedAt) {
      return false;
    }

    const completedTime = new Date(onboardingCompletedAt).getTime();
    const now = Date.now();

    return now - completedTime < RECENTLY_ONBOARDED_THRESHOLD;
  }

  /**
   * Submit feedback to backend
   */
  async sendFeedback(message: string, userId: string): Promise<{
    success: boolean;
    message: string;
    feedbackId?: string;
  }> {
    try {
      const response = await fetch(`${this.BASE_URL}/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: message.trim(),
          userId: userId,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      logger.error('Error sending feedback:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const apiService = new ApiService();
