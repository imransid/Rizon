/**
 * @format
 * Unit tests for SocketService
 */

import { socketService, OnboardingReplyData } from '../../src/services/SocketService';
import { io } from 'socket.io-client';

// Mock socket.io-client
let mockSocketInstance: any;

jest.mock('socket.io-client', () => {
  mockSocketInstance = {
    id: 'mock-socket-id',
    connected: false,
    emit: jest.fn(),
    on: jest.fn(),
    once: jest.fn(),
    off: jest.fn(),
    disconnect: jest.fn(),
  };

  return {
    io: jest.fn(() => mockSocketInstance),
  };
});

describe('SocketService', () => {
  let mockSocket: any;

  beforeEach(() => {
    jest.clearAllMocks();
    // Reset mock socket
    mockSocketInstance.connected = false;
    mockSocketInstance.emit.mockClear();
    mockSocketInstance.on.mockClear();
    mockSocketInstance.once.mockClear();
    mockSocketInstance.off.mockClear();
    mockSocketInstance.disconnect.mockClear();
    mockSocket = mockSocketInstance;
  });

  describe('connect', () => {
    it('should create socket connection', () => {
      socketService.connect();
      expect(io).toHaveBeenCalled();
    });

    it('should not create new connection if already connected', () => {
      // First connect to create socket
      socketService.connect();
      expect(io).toHaveBeenCalledTimes(1);
      
      // Set connected to true
      mockSocket.connected = true;
      const connectHandler = mockSocket.on.mock.calls.find((call: any[]) => call[0] === 'connect')?.[1];
      if (connectHandler) {
        connectHandler();
      }
      
      // Try to connect again
      socketService.connect();
      // Should not create another connection (io should still be called once)
      expect(io).toHaveBeenCalledTimes(1);
    });
  });

  describe('disconnect', () => {
    it('should disconnect socket', () => {
      socketService.connect();
      // Trigger connect event to set isConnected
      const connectHandler = mockSocket.on.mock.calls.find((call: any[]) => call[0] === 'connect')?.[1];
      if (connectHandler) {
        connectHandler();
      }
      socketService.disconnect();
      expect(mockSocket.disconnect).toHaveBeenCalled();
    });
  });

  describe('emitUserOnboarded', () => {
    it('should emit user:onboarded event when connected', () => {
      socketService.connect();
      // Trigger connect event to set isConnected
      const connectHandler = mockSocket.on.mock.calls.find((call: any[]) => call[0] === 'connect')?.[1];
      if (connectHandler) {
        connectHandler();
      }
      mockSocket.connected = true;
      socketService.emitUserOnboarded('user-123');

      expect(mockSocket.emit).toHaveBeenCalledWith('user:onboarded', {
        userId: 'user-123',
        timestamp: expect.any(String),
      });
    });

    it('should attempt to connect if not connected', () => {
      jest.useFakeTimers();
      mockSocket.connected = false;
      socketService.connect();
      socketService.emitUserOnboarded('user-123');

      // Should attempt connection via setTimeout
      jest.advanceTimersByTime(1000);
      expect(mockSocket.emit).toHaveBeenCalled();
      jest.useRealTimers();
    });
  });

  describe('registerUser', () => {
    it('should register user when connected', () => {
      socketService.connect();
      // Trigger connect event to set isConnected
      const connectHandler = mockSocket.on.mock.calls.find((call: any[]) => call[0] === 'connect')?.[1];
      if (connectHandler) {
        connectHandler();
      }
      mockSocket.connected = true;
      socketService.registerUser('user-123');

      expect(mockSocket.emit).toHaveBeenCalledWith('user:register', { userId: 'user-123' });
    });

    it('should wait for connection if not connected', () => {
      // Disconnect any existing connection first
      socketService.disconnect();
      
      // Reset mocks
      mockSocket.once.mockClear();
      mockSocket.emit.mockClear();
      mockSocket.on.mockClear();
      
      // Set socket as not connected
      mockSocket.connected = false;
      
      // Connect to create the socket instance
      socketService.connect();
      
      // Verify socket was created
      expect(io).toHaveBeenCalled();
      
      // The service's internal isConnected starts as false
      // The connected getter checks: this.isConnected && this.socket?.connected === true
      // Since both are false, the getter returns false
      // So registerUser should go into the else branch and set up once('connect')
      
      // Clear any previous once calls from connect() setup (connect() uses 'on', not 'once')
      mockSocket.once.mockClear();
      
      // Register user before connection - this should set up a once listener
      socketService.registerUser('user-123');

      // Check all once calls to see what was registered
      const allOnceCalls = mockSocket.once.mock.calls;
      
      // The registerUser method should have called once('connect') if socket exists but not connected
      // Filter for 'connect' event
      const connectOnceCalls = allOnceCalls.filter((call: any[]) => call[0] === 'connect');
      
      // The registerUser should have set up a once('connect') listener
      // If it didn't, it means either:
      // 1. this.socket is null/undefined (but connect() should have set it)
      // 2. this.isConnected returned true (unlikely since we set connected = false and didn't trigger connect handler)
      expect(connectOnceCalls.length).toBeGreaterThan(0);
      
      // Get the connect handler
      const connectHandler = connectOnceCalls[0][1];
      
      // Simulate connection by setting both the socket's connected property and triggering the handler
      mockSocket.connected = true;
      connectHandler();
      
      // After connection, should emit register event
      expect(mockSocket.emit).toHaveBeenCalledWith('user:register', { userId: 'user-123' });
    });
  });

  describe('onOnboardingReply', () => {
    it('should set up listener for onboarding reply', () => {
      socketService.connect();
      // Trigger connect event to set isConnected
      const connectHandler = mockSocket.on.mock.calls.find((call: any[]) => call[0] === 'connect')?.[1];
      if (connectHandler) {
        connectHandler();
      }
      mockSocket.connected = true;

      const callback = jest.fn();
      socketService.onOnboardingReply(callback);

      expect(mockSocket.on).toHaveBeenCalledWith('user:onboarded:reply', expect.any(Function));
    });

    it('should call callback when reply is received', () => {
      mockSocket.connected = true;
      socketService.connect();

      const callback = jest.fn();
      socketService.onOnboardingReply(callback);

      // Simulate event
      const handler = (mockSocket.on as jest.Mock).mock.calls.find(
        (call) => call[0] === 'user:onboarded:reply'
      )?.[1];

      const mockData: OnboardingReplyData = {
        success: true,
        message: 'Onboarding completed',
        user: {
          id: 'user-123',
          email: 'user@example.com',
          isOnboarded: true,
          onboardingCompletedAt: new Date().toISOString(),
        },
        timestamp: new Date().toISOString(),
      };

      if (handler) {
        handler(mockData);
        expect(callback).toHaveBeenCalledWith(mockData);
      }
    });
  });

  describe('onOnboardingNotification', () => {
    it('should set up listener for onboarding notification', () => {
      socketService.connect();
      // Trigger connect event to set isConnected
      const connectHandler = mockSocket.on.mock.calls.find((call: any[]) => call[0] === 'connect')?.[1];
      if (connectHandler) {
        connectHandler();
      }
      mockSocket.connected = true;

      const callback = jest.fn();
      socketService.onOnboardingNotification(callback);

      expect(mockSocket.on).toHaveBeenCalledWith('user:onboarded:notification', expect.any(Function));
    });
  });

  describe('sendFeedback', () => {
    it('should send feedback when connected', async () => {
      jest.useFakeTimers();
      socketService.connect();
      // Trigger connect event to set isConnected
      const connectHandler = mockSocket.on.mock.calls.find((call: any[]) => call[0] === 'connect')?.[1];
      if (connectHandler) {
        connectHandler();
      }
      mockSocket.connected = true;

      // Mock reply
      const replyHandler = jest.fn((event, callback) => {
        if (event === 'feedback:reply') {
          setTimeout(() => {
            callback({
              success: true,
              message: 'Feedback received',
              feedbackId: 'feedback-123',
            });
          }, 100);
        }
      });
      mockSocket.once = replyHandler;

      const promise = socketService.sendFeedback('Great app!', 'user-123');

      // Fast-forward timers
      jest.advanceTimersByTime(100);

      const result = await promise;

      expect(result.success).toBe(true);
      expect(mockSocket.emit).toHaveBeenCalledWith('feedback:send', {
        message: 'Great app!',
        userId: 'user-123',
        timestamp: expect.any(String),
      });
    });

    it('should reject if connection timeout', async () => {
      mockSocket.connected = false;
      socketService.connect();

      const promise = socketService.sendFeedback('Feedback', 'user-123');

      // Fast-forward past timeout
      jest.advanceTimersByTime(5000);

      await expect(promise).rejects.toThrow();
    });
  });

  describe('connected getter', () => {
    it('should return true when socket is connected', () => {
      socketService.connect();
      mockSocket.connected = true;
      // Trigger connect event to set isConnected
      const connectHandler = mockSocket.on.mock.calls.find((call: any[]) => call[0] === 'connect')?.[1];
      if (connectHandler) {
        connectHandler();
      }
      expect(socketService.connected).toBe(true);
    });

    it('should return false when socket is not connected', () => {
      mockSocket.connected = false;
      socketService.connect();
      expect(socketService.connected).toBe(false);
    });
  });
});
