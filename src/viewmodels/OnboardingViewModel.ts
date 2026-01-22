import { useState, useRef, useEffect, useCallback } from 'react';
import {
  useSharedValue,
  useAnimatedRef,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { Dimensions } from 'react-native';
import { onboardingData, OnboardingSlide } from '../models/OnboardingSlide';
import { socketService, OnboardingReplyData } from '../services/SocketService';
import { apiService } from '../services/ApiService';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

/**
 * ViewModel: OnboardingViewModel
 * Manages the state and business logic for the onboarding screen
 */
const USER_ID_STORAGE_KEY = '@rizon:userId';
const BOTTOM_SHEET_SHOWN_KEY = '@rizon:bottomSheetShown';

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
  const scrollViewRef = useAnimatedRef<any>();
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
      const hasShown = await AsyncStorage.getItem(BOTTOM_SHEET_SHOWN_KEY);
      if (hasShown === 'true') {
        console.log('ℹ️ Bottom sheet already shown, skipping');
        return;
      }

      // Mark as shown and display
      await AsyncStorage.setItem(BOTTOM_SHEET_SHOWN_KEY, 'true');
      setOnboardingUserData(userData);
      setShowBottomSheet(true);
      console.log('📋 Bottom sheet shown');
    } catch (error) {
      console.error('Error showing bottom sheet:', error);
      // Still try to show it if storage fails
      setOnboardingUserData(userData);
      setShowBottomSheet(true);
    }
  }, []);

  /**
   * Handles onboarding reply from server
   */
  const handleOnboardingReply = useCallback(async (data: OnboardingReplyData) => {
    console.log('✅ Onboarding confirmed by server:', data);
    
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
    console.log('📬 Backend notification: User just got onboarded:', data);
    
    // Store user data and show bottom sheet immediately (with safety check)
    await showBottomSheetSafely(data.user);
  }, [showBottomSheetSafely]);

  /**
   * Shows bottom sheet if user was recently onboarded
   */
  const checkAndShowBottomSheetIfRecentlyOnboarded = useCallback(async (userId: string) => {
    try {
      // First check if we've already shown the bottom sheet
      const hasShown = await AsyncStorage.getItem(BOTTOM_SHEET_SHOWN_KEY);
      if (hasShown === 'true') {
        console.log('ℹ️ Bottom sheet already shown, skipping backend check');
        return;
      }

      console.log('🔍 Checking backend for user onboarding status...');
      const userData = await apiService.getUserData(userId);
      
      console.log('📊 User data from backend:', userData);
      
      // Check if user was recently onboarded (within last 5 minutes)
      if (userData.isOnboarded && apiService.isRecentlyOnboarded(userData.onboardingCompletedAt)) {
        console.log('✅ User was recently onboarded, showing bottom sheet');
        await showBottomSheetSafely(userData);
      } else {
        console.log('ℹ️ User not recently onboarded or not onboarded yet');
      }
    } catch (error) {
      console.error('❌ Error checking user status from backend:', error);
      // Don't show error to user, just log it
    }
  }, [showBottomSheetSafely]);

  /**
   * Initialize user ID and socket connection
   */
  useEffect(() => {
    const initializeUser = async () => {
      try {
        // Get or create user ID
        let storedUserId = await AsyncStorage.getItem(USER_ID_STORAGE_KEY);
        if (!storedUserId) {
          // Generate a unique user ID
          storedUserId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
          await AsyncStorage.setItem(USER_ID_STORAGE_KEY, storedUserId);
        }
        setUserId(storedUserId);

        // Connect socket
        socketService.connect();

        // Register user with socket for targeted notifications
        socketService.registerUser(storedUserId);

        // Set up listeners - the service will handle connection timing
        socketService.onOnboardingReply(handleOnboardingReply);
        socketService.onOnboardingNotification(handleOnboardingNotification);

        // Check backend status to see if user was recently onboarded
        // Only check once on startup, and wait for socket connection
        if (!hasCheckedBackendStatus.current) {
          hasCheckedBackendStatus.current = true;
          
          let attempts = 0;
          const maxAttempts = 10; // 5 seconds max wait (10 * 500ms)
          
          // Wait for socket connection before checking backend
          const checkWhenConnected = () => {
            attempts++;
            if (socketService.connected) {
              checkAndShowBottomSheetIfRecentlyOnboarded(storedUserId);
            } else if (attempts < maxAttempts) {
              // Wait a bit and try again
              setTimeout(checkWhenConnected, 500);
            } else {
              // Timeout: check anyway (might work with HTTP even if socket fails)
              console.warn('Socket connection timeout, checking backend anyway');
              checkAndShowBottomSheetIfRecentlyOnboarded(storedUserId);
            }
          };
          
          // Start checking after initial delay
          setTimeout(checkWhenConnected, 500);
        }
      } catch (error) {
        console.error('Error initializing user:', error);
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
    // TODO: Navigate to main app after closing bottom sheet
  }, []);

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
      console.error('User ID not available');
      setOnboardingStatus({
        loading: false,
        success: false,
        error: 'User ID not available',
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
          console.warn('Onboarding reply timeout');
          return {
            loading: false,
            success: false,
            error: 'Server response timeout',
          };
        }
        return prev;
      });
      timeoutRef.current = null;
    }, 10000); // 10 second timeout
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
  };
};
