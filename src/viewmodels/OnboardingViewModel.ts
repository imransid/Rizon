import { useState, useRef, useEffect, useCallback } from 'react';
import {
  useSharedValue,
  useAnimatedRef,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import Animated from 'react-native-reanimated';
import { Dimensions } from 'react-native';
import { onboardingData, OnboardingSlide } from '../models/OnboardingSlide';
import { socketService, OnboardingReplyData } from '../services/SocketService';
import { apiService } from '../services/ApiService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { logger } from '../utils/logger';
import { STORAGE_KEYS, TIMEOUTS } from '../constants/config';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

/**
 * ViewModel: OnboardingViewModel
 * Manages the state and business logic for the onboarding screen
 */

export const useOnboardingViewModel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userId, setUserId] = useState<string | null>(null);
  const [onboardingStatus, setOnboardingStatus] = useState<{
    loading: boolean;
    success: boolean;
    error: string | null;
  }>({
    loading: false,
    success: false,
    error: null,
  });
  const [showBottomSheet, setShowBottomSheet] = useState(false);
  const [onboardingUserData, setOnboardingUserData] = useState<{
    id: string;
    email: string;
    isOnboarded: boolean;
    onboardingCompletedAt: string | null;
  } | null>(null);
  const scrollViewRef = useAnimatedRef<Animated.ScrollView>();
  const scrollX = useSharedValue(0);
  const glassOpacity = useSharedValue(0.6);
  const darkOverlayOpacity = useSharedValue(0.7);
  const previousIndex = useSharedValue(-1);
  const timeoutRef = useRef<number | null>(null);
  const hasCheckedBackendStatus = useRef(false);


  /**
   * Safely shows bottom sheet if not already shown
   */
  const showBottomSheetSafely = useCallback(async (userData: {
    id: string;
    email: string;
    isOnboarded: boolean;
    onboardingCompletedAt: string | null;
  }) => {
    try {
      // Check if we've already shown the bottom sheet
      const hasShown = await AsyncStorage.getItem(STORAGE_KEYS.BOTTOM_SHEET_SHOWN);
      if (hasShown === 'true') {
        logger.debug('Bottom sheet already shown, skipping');
        return;
      }

      // Mark as shown and display
      await AsyncStorage.setItem(STORAGE_KEYS.BOTTOM_SHEET_SHOWN, 'true');
      setOnboardingUserData(userData);
      setShowBottomSheet(true);
    } catch (error) {
      logger.error('Error showing bottom sheet:', error);
      // Still try to show it if storage fails
      setOnboardingUserData(userData);
      setShowBottomSheet(true);
    }
  }, []);

  /**
   * Handles onboarding reply from server
   */
  const handleOnboardingReply = useCallback(async (data: OnboardingReplyData) => {
    logger.info('Onboarding confirmed by server');
    
    // Clear timeout if it exists
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    setOnboardingStatus({
      loading: false,
      success: true,
      error: null,
    });

    // Store user data and show bottom sheet immediately (with safety check)
    await showBottomSheetSafely(data.user);
  }, [showBottomSheetSafely]);

  /**
   * Handles backend-initiated onboarding notification
   * This is called when backend detects onboarding completion and sends notification
   */
  const handleOnboardingNotification = useCallback(async (data: OnboardingReplyData) => {
    logger.info('Backend notification: User just got onboarded');
    
    // Store user data and show bottom sheet immediately (with safety check)
    await showBottomSheetSafely(data.user);
  }, [showBottomSheetSafely]);

  /**
   * Shows bottom sheet if user was recently onboarded
   */
  const checkAndShowBottomSheetIfRecentlyOnboarded = useCallback(async (userId: string) => {
    try {
      // First check if we've already shown the bottom sheet
      const hasShown = await AsyncStorage.getItem(STORAGE_KEYS.BOTTOM_SHEET_SHOWN);
      if (hasShown === 'true') {
        logger.debug('Bottom sheet already shown, skipping backend check');
        return;
      }

      logger.debug('Checking backend for user onboarding status');
      const userData = await apiService.getUserData(userId);
      
      // Check if user was recently onboarded (within last 5 minutes)
      if (userData.isOnboarded && apiService.isRecentlyOnboarded(userData.onboardingCompletedAt)) {
        logger.info('User was recently onboarded, showing bottom sheet');
        await showBottomSheetSafely(userData);
      }
    } catch (error) {
      logger.error('Error checking user status from backend:', error);
      // Don't show error to user, just log it
    }
  }, [showBottomSheetSafely]);

  /**
   * Initialize user ID and socket connection
   */
  useEffect(() => {
    const initializeUser = async () => {
      try {
        // Generate a new unique user ID on each app reload (no storage)
        const newUserId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        setUserId(newUserId);

        // Clear bottom sheet shown flag for new user session
        await AsyncStorage.removeItem(STORAGE_KEYS.BOTTOM_SHEET_SHOWN);

        // Connect socket
        socketService.connect();

        // Register user with socket for targeted notifications
        socketService.registerUser(newUserId);

        // Set up listeners - the service will handle connection timing
        socketService.onOnboardingReply(handleOnboardingReply);
        socketService.onOnboardingNotification(handleOnboardingNotification);

        // Check backend status to see if user was recently onboarded
        // Only check once on startup, and wait for socket connection
        if (!hasCheckedBackendStatus.current) {
          hasCheckedBackendStatus.current = true;
          
          let attempts = 0;
          const maxAttempts = TIMEOUTS.SOCKET_CONNECTION_MAX_ATTEMPTS;
          
          // Wait for socket connection before checking backend
          const checkWhenConnected = () => {
            attempts++;
            if (socketService.connected) {
              checkAndShowBottomSheetIfRecentlyOnboarded(newUserId);
            } else if (attempts < maxAttempts) {
              // Wait a bit and try again
              setTimeout(checkWhenConnected, TIMEOUTS.SOCKET_CONNECTION_CHECK);
            } else {
              // Timeout: check anyway (might work with HTTP even if socket fails)
              logger.warn('Socket connection timeout, checking backend anyway');
              checkAndShowBottomSheetIfRecentlyOnboarded(newUserId);
            }
          };
          
          // Start checking after initial delay
          setTimeout(checkWhenConnected, TIMEOUTS.SOCKET_CONNECTION_CHECK);
        }
      } catch (error) {
        logger.error('Error initializing user:', error);
      }
    };

    initializeUser();

    // Cleanup on unmount
    return () => {
      socketService.offOnboardingReply();
      socketService.offOnboardingNotification();
      // Don't disconnect socket here as it might be used elsewhere
      // socketService.disconnect();
    };
  }, [handleOnboardingReply, handleOnboardingNotification, checkAndShowBottomSheetIfRecentlyOnboarded]);

  /**
   * Closes the bottom sheet
   */
  const handleCloseBottomSheet = useCallback(() => {
    setShowBottomSheet(false);
  }, []);

  /**
   * Resets all app state - like restarting the app
   * Called after feedback is submitted successfully
   */
  const resetAppState = useCallback(async () => {
    try {
      logger.debug('Resetting app state');
      
      // Generate new user ID
      const newUserId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      setUserId(newUserId);

      // Reset onboarding state
      setCurrentIndex(0);
      setOnboardingStatus({
        loading: false,
        success: false,
        error: null,
      });
      setShowBottomSheet(false);
      setOnboardingUserData(null);

      // Clear AsyncStorage
      await AsyncStorage.removeItem(STORAGE_KEYS.BOTTOM_SHEET_SHOWN);

      // Reset scroll position
      scrollX.value = 0;
      if (scrollViewRef.current) {
        scrollViewRef.current.scrollTo({
          x: 0,
          animated: false,
        });
      }

      // Reset glass and overlay opacity
      glassOpacity.value = 0.6;
      darkOverlayOpacity.value = 0.7;
      previousIndex.value = -1;

      // Re-register new user with socket
      socketService.registerUser(newUserId);

      // Reset backend status check flag
      hasCheckedBackendStatus.current = false;
    } catch (error) {
      logger.error('Error resetting app state:', error);
    }
  }, [scrollX, glassOpacity, darkOverlayOpacity, previousIndex, scrollViewRef]);

  /**
   * Updates the current slide index
   * This function runs on the JS thread
   */
  const updateCurrentIndex = (index: number) => {
    setCurrentIndex(index);
  };

  /**
   * Handles the next button press
   */
  const handleNext = () => {
    if (currentIndex < onboardingData.length - 1) {
      const nextIndex = currentIndex + 1;
      scrollX.value = withSpring(nextIndex * SCREEN_WIDTH);
      scrollViewRef.current?.scrollTo({
        x: nextIndex * SCREEN_WIDTH,
        animated: true,
      });
      setCurrentIndex(nextIndex);
    } else {
      // Last slide - emit onboarding event
      handleOnboardingComplete();
    }
  };

  /**
   * Handles onboarding completion - emits socket event
   */
  const handleOnboardingComplete = () => {
    if (!userId) {
      logger.error('User ID not available');
      setOnboardingStatus({
        loading: false,
        success: false,
        error: 'Unable to complete onboarding. Please try again.',
      });
      return;
    }

    setOnboardingStatus({
      loading: true,
      success: false,
      error: null,
    });

    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Emit onboarding event to backend
    socketService.emitUserOnboarded(userId);

    // Set a timeout in case server doesn't respond
    timeoutRef.current = setTimeout(() => {
      setOnboardingStatus((prev) => {
        if (prev.loading) {
          logger.warn('Onboarding reply timeout');
          return {
            loading: false,
            success: false,
            error: 'Request timed out. Please check our connection and try again.',
          };
        }
        return prev;
      });
      timeoutRef.current = null;
    }, TIMEOUTS.ONBOARDING_REPLY);
  };

  /**
   * Handles scroll events and updates animations
   * This is a worklet function that runs on the UI thread
   */
  const handleScroll = (contentOffsetX: number) => {
    'worklet';
    scrollX.value = contentOffsetX;
    const progress = contentOffsetX / SCREEN_WIDTH;
    glassOpacity.value = withTiming(0.5 + (progress % 1) * 0.15, { duration: 100 });
    darkOverlayOpacity.value = withTiming(0.65 + (progress % 1) * 0.1, { duration: 100 });
    const index = Math.round(contentOffsetX / SCREEN_WIDTH);
    
    // Only update if index changed to avoid unnecessary state updates
    if (index !== previousIndex.value) {
      previousIndex.value = index;
      runOnJS(updateCurrentIndex)(index);
    }
  };

  return {
    // State
    currentIndex,
    slides: onboardingData,
    scrollViewRef,
    scrollX,
    glassOpacity,
    darkOverlayOpacity,
    userId,
    onboardingStatus,
    showBottomSheet,
    onboardingUserData,
    
    // Methods
    handleNext,
    handleScroll,
    updateCurrentIndex,
    handleCloseBottomSheet,
    resetAppState,
  };
};
