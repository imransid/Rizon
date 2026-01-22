import { Platform } from 'react-native';
import { io, Socket } from 'socket.io-client';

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
      console.log('Socket already connected');
      return;
    }

    console.log('Socket connecting to', this.SERVER_URL);
    this.socket = io(this.SERVER_URL, {
      transports: ['polling', 'websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      console.log('✅ Socket connected:', this.socket?.id);
      this.isConnected = true;
    });

    this.socket.on('disconnect', (reason) => {
      console.log('❌ Socket disconnected:', reason);
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('❌ Socket connection error:', error.message);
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
      console.log('Socket disconnected');
    }
  }

  /**
   * Emit user onboarded event
   */
  emitUserOnboarded(userId: string, timestamp?: string): void {
    if (!this.socket || !this.isConnected) {
      console.warn('Socket not connected, attempting to connect...');
      this.connect();
      // Wait a bit for connection, then try again
      setTimeout(() => {
        if (this.socket?.connected) {
          this.socket.emit('user:onboarded', {
            userId,
            timestamp: timestamp || new Date().toISOString(),
          });
        } else {
          console.error('Failed to connect socket');
        }
      }, 1000);
      return;
    }

    this.socket.emit('user:onboarded', {
      userId,
      timestamp: timestamp || new Date().toISOString(),
    });
    console.log('📤 Emitted user:onboarded event for userId:', userId);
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
          console.log('📥 Received onboarding reply:', data);
          callback(data);
        });
        console.log('✅ Onboarding reply listener registered');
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
      console.log('📝 Registered user with socket:', userId);
    } else {
      // Wait for connection then register
      if (this.socket) {
        this.socket.once('connect', () => {
          this.socket?.emit('user:register', { userId });
          console.log('📝 Registered user with socket after connection:', userId);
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
          console.log('📬 Received onboarding notification from backend:', data);
          callback(data);
        });
        console.log('✅ Onboarding notification listener registered');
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
