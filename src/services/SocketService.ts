import { Platform } from 'react-native';
import { io, Socket } from 'socket.io-client';
import { logger } from '../utils/logger';
import { TIMEOUTS } from '../constants/config';

/**
 * Service: SocketService
 * Manages socket.io connection and communication
 * Following MVVM pattern - this is the service layer
 */
/** Dev override: set our machine IP (e.g. 'http://192.168.1.100:3000') when using a physical device. */
const DEV_SOCKET_URL_OVERRIDE: string | null = null;

class SocketService {
  private socket: Socket | null = null;
  private get SERVER_URL(): string {
    if (!__DEV__) return 'https://our-production-server.com';
    if (DEV_SOCKET_URL_OVERRIDE) return DEV_SOCKET_URL_OVERRIDE;
    return Platform.OS === 'android'
      ? 'http://10.0.2.2:3000'
      : 'http://localhost:3000';
  }
  private isConnected = false;

  /**
   * Initialize socket connection
   */
  connect(): void {
    if (this.socket?.connected) {
      logger.debug('Socket already connected');
      return;
    }

    logger.debug('Socket connecting to', this.SERVER_URL);
    this.socket = io(this.SERVER_URL, {
      transports: ['polling', 'websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      logger.info('Socket connected:', this.socket?.id);
      this.isConnected = true;
    });

    this.socket.on('disconnect', (reason) => {
      logger.warn('Socket disconnected:', reason);
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      logger.error('Socket connection error:', error.message);
      this.isConnected = false;
    });
  }

  /**
   * Disconnect socket
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      logger.debug('Socket disconnected');
    }
  }

  /**
   * Emit user onboarded event
   */
  emitUserOnboarded(userId: string, timestamp?: string): void {
    if (!this.socket || !this.isConnected) {
      logger.warn('Socket not connected, attempting to connect...');
      this.connect();
      // Wait a bit for connection, then try again
      setTimeout(() => {
        if (this.socket?.connected) {
          this.socket.emit('user:onboarded', {
            userId,
            timestamp: timestamp || new Date().toISOString(),
          });
        } else {
          logger.error('Failed to connect socket after retry');
        }
      }, 1000);
      return;
    }

    this.socket.emit('user:onboarded', {
      userId,
      timestamp: timestamp || new Date().toISOString(),
    });
    logger.debug('Emitted user:onboarded event for userId:', userId);
  }

  /**
   * Listen for onboarding reply
   */
  onOnboardingReply(callback: (data: OnboardingReplyData) => void): void {
    // Always set up listener - it will work even if socket connects later
    const setupListener = () => {
      if (this.socket) {
        // Remove any existing listener first to avoid duplicates
        this.socket.off('user:onboarded:reply');
        
        this.socket.on('user:onboarded:reply', (data) => {
          logger.debug('Received onboarding reply');
          callback(data);
        });
        logger.debug('Onboarding reply listener registered');
      }
    };

    if (this.socket && this.socket.connected) {
      // Socket is already connected, set up listener immediately
      setupListener();
    } else {
      // Socket not connected yet, set up listener when it connects
      if (this.socket) {
        this.socket.once('connect', () => {
          setupListener();
        });
      } else {
        // Socket not created yet, wait a bit and try again
        setTimeout(() => {
          if (this.socket) {
            if (this.socket.connected) {
              setupListener();
            } else {
              this.socket.once('connect', () => {
                setupListener();
              });
            }
          }
        }, 100);
      }
    }
  }

  /**
   * Remove onboarding reply listener
   */
  offOnboardingReply(): void {
    if (this.socket) {
      this.socket.off('user:onboarded:reply');
    }
  }

  /**
   * Register user ID with socket for targeted notifications
   */
  registerUser(userId: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('user:register', { userId });
      logger.debug('Registered user with socket:', userId);
    } else {
      // Wait for connection then register
      if (this.socket) {
        this.socket.once('connect', () => {
          this.socket?.emit('user:register', { userId });
          logger.debug('Registered user with socket after connection:', userId);
        });
      }
    }
  }

  /**
   * Listen for backend-initiated onboarding notification events
   */
  onOnboardingNotification(callback: (data: OnboardingReplyData) => void): void {
    const setupListener = () => {
      if (this.socket) {
        this.socket.off('user:onboarded:notification');
        
        this.socket.on('user:onboarded:notification', (data) => {
          logger.debug('Received onboarding notification from backend');
          callback(data);
        });
        logger.debug('Onboarding notification listener registered');
      }
    };

    if (this.socket && this.socket.connected) {
      setupListener();
    } else {
      if (this.socket) {
        this.socket.once('connect', () => {
          setupListener();
        });
      } else {
        setTimeout(() => {
          if (this.socket) {
            if (this.socket.connected) {
              setupListener();
            } else {
              this.socket.once('connect', () => {
                setupListener();
              });
            }
          }
        }, 100);
      }
    }
  }

  /**
   * Remove onboarding notification listener
   */
  offOnboardingNotification(): void {
    if (this.socket) {
      this.socket.off('user:onboarded:notification');
    }
  }

  /**
   * Check if socket is connected
   */
  get connected(): boolean {
    return this.isConnected && this.socket?.connected === true;
  }

  /**
   * Send feedback via socket.io - new simplified method
   */
  sendFeedback(message: string, userId: string): Promise<{
    success: boolean;
    message: string;
    feedbackId?: string;
  }> {
    return new Promise((resolve, reject) => {
      logger.debug('sendFeedback called - checking socket connection');
      
      // Ensure socket exists
      if (!this.socket) {
        logger.debug('Socket not initialized, connecting...');
        this.connect();
      }

      // Check current connection status
      const isConnected = this.socket?.connected === true;
      logger.debug('Socket connection status:', isConnected ? 'connected' : 'not connected');

      // If already connected, send immediately
      if (isConnected) {
        this.isConnected = true;
        this.emitFeedbackMessage(message, userId, resolve, reject);
        return;
      }

      // Wait for connection with timeout
      let attempts = 0;
      const maxAttempts = 30; // 3 seconds (30 * 100ms)
      let connectionTimeout: number | null = null;
      let checkInterval: number | null = null;
      
      // Start checking for connection
      checkInterval = setInterval(() => {
        attempts++;
        
        if (this.socket?.connected === true) {
          // Connected! Clear timeout and interval, then send
          logger.debug('Socket connected after', attempts, 'attempts');
          if (connectionTimeout) {
            clearTimeout(connectionTimeout);
          }
          clearInterval(checkInterval!);
          this.isConnected = true;
          this.emitFeedbackMessage(message, userId, resolve, reject);
          return;
        }
        
        // Check if max attempts reached
        if (attempts >= maxAttempts) {
          logger.warn('Socket connection timeout after', attempts, 'attempts');
          if (connectionTimeout) {
            clearTimeout(connectionTimeout);
          }
          clearInterval(checkInterval!);
          reject(new Error('Unable to connect. Please check our internet connection and try again.'));
          return;
        }
      }, 100);

      // Overall timeout safety
      connectionTimeout = setTimeout(() => {
        if (!this.socket?.connected) {
          logger.warn('Socket connection overall timeout');
          clearInterval(checkInterval!);
          reject(new Error('Connection timeout. Please check our internet connection and try again.'));
        }
      }, TIMEOUTS.SOCKET_CONNECTION_OVERALL);
    });
  }

  /**
   * Send feedback via socket.io (legacy method - kept for compatibility)
   */
  emitFeedback(message: string, userId: string): Promise<{
    success: boolean;
    message: string;
    feedbackId?: string;
  }> {
    return this.sendFeedback(message, userId);
  }

  /**
   * Emit feedback message to server
   */
  private emitFeedbackMessage(
    message: string,
    userId: string,
    resolve: (value: { success: boolean; message: string; feedbackId?: string }) => void,
    reject: (error: Error) => void
  ): void {
    if (!this.socket) {
      reject(new Error('Socket not available'));
      return;
    }

    // Double-check socket is connected
    if (!this.socket.connected) {
      reject(new Error('Socket not connected'));
      return;
    }

    let timeoutId: number | null = null;
    let isResolved = false;

    // Set up one-time listener for feedback reply
    const replyListener = (data: {
      success: boolean;
      message: string;
      feedbackId?: string;
    }) => {
      logger.debug('Received feedback:reply');
      
      if (isResolved) {
        logger.warn('Already resolved, ignoring duplicate reply');
        return;
      }
      isResolved = true;
      
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      
      // Remove listeners
      if (this.socket) {
        this.socket.off('feedback:reply', replyListener);
        this.socket.off('feedback:error', errorListener);
      }
      
      if (data && data.success) {
        logger.debug('Feedback reply successful, resolving promise');
        resolve(data);
      } else {
        logger.error('Feedback reply indicates failure');
        reject(new Error(data?.message || 'Failed to send feedback'));
      }
    };

    // Set up error listener
    const errorListener = (error: { message?: string } | Error | string) => {
      logger.error('Received feedback:error:', error);
      
      if (isResolved) {
        logger.warn('Already resolved, ignoring error');
        return;
      }
      isResolved = true;
      
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      
      // Remove listeners
      if (this.socket) {
        this.socket.off('feedback:reply', replyListener);
        this.socket.off('feedback:error', errorListener);
      }
      
      const errorMessage = error instanceof Error 
        ? error.message 
        : typeof error === 'string' 
        ? error 
        : error?.message || 'Unknown error';
      reject(new Error(errorMessage));
    };

    // Set up listeners - use 'on' and manually manage cleanup
    if (!this.socket) {
      reject(new Error('Socket not available for listeners'));
      return;
    }

    // Remove any existing listeners first to avoid duplicates
    this.socket.off('feedback:reply', replyListener);
    this.socket.off('feedback:error', errorListener);
    
    // Add new listeners - use once to ensure they're only called once
    this.socket.once('feedback:reply', replyListener);
    this.socket.once('feedback:error', errorListener);
    
    logger.debug('Set up listeners for feedback:reply and feedback:error');

    // Set timeout for reply
    timeoutId = setTimeout(() => {
      if (isResolved) return;
      isResolved = true;
      
      logger.warn('Feedback reply timeout - no response from server');
      
      // Remove listeners
      if (this.socket) {
        this.socket.off('feedback:reply', replyListener);
        this.socket.off('feedback:error', errorListener);
      }
      
      reject(new Error('Request timed out. Please try again.'));
    }, TIMEOUTS.FEEDBACK_REPLY);

    // Emit feedback event
    try {
      const feedbackData = {
        message: message.trim(),
        userId: userId,
        timestamp: new Date().toISOString(),
      };
      
      logger.debug('Emitting feedback:send event');
      
      // Simple emit - no callback needed
      this.socket.emit('feedback:send', feedbackData);
      
      logger.debug('Feedback:send event emitted successfully');
    } catch (emitError) {
      logger.error('Error emitting feedback:', emitError);
      
      // Clear listeners and timeout if emit fails
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      if (this.socket) {
        this.socket.off('feedback:reply', replyListener);
        this.socket.off('feedback:error', errorListener);
      }
      reject(new Error('Failed to send feedback: ' + (emitError instanceof Error ? emitError.message : 'Unknown error')));
    }
  }

  /**
   * Get socket instance (for advanced usage)
   */
  getSocket(): Socket | null {
    return this.socket;
  }
}

// Types
export interface OnboardingReplyData {
  success: boolean;
  message: string;
  user: {
    id: string;
    email: string;
    isOnboarded: boolean;
    onboardingCompletedAt: string | null;
  };
  timestamp: string;
}

// Export singleton instance
export const socketService = new SocketService();
