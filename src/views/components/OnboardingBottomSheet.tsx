import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  TouchableWithoutFeedback,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FeedbackBottomSheet } from './FeedbackBottomSheet';
import { ReviewBottomSheet } from './ReviewBottomSheet';
import { AppStoreBottomSheet } from './AppStoreBottomSheet';
import { logger } from '../../utils/logger';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');
const BOTTOM_SHEET_HEIGHT = SCREEN_HEIGHT * 0.4 + 50;

interface OnboardingBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  userData?: {
    id: string;
    email: string;
    isOnboarded: boolean;
    onboardingCompletedAt: string | null;
  };
  onResetApp?: () => void;
  onFadeOutContent?: () => void;
  onReviewSheetClose?: () => void;
}

/**
 * View: OnboardingBottomSheet
 * Bottom sheet that appears when onboarding is confirmed
 */
export const OnboardingBottomSheet: React.FC<OnboardingBottomSheetProps> = ({
  visible,
  onClose,
  userData,
  onResetApp,
  onFadeOutContent,
  onReviewSheetClose,
}) => {
  const [showFeedbackSheet, setShowFeedbackSheet] = useState(false);
  const [showReviewSheet, setShowReviewSheet] = useState(false);
  const [showAppStoreSheet, setShowAppStoreSheet] = useState(false);
  const [isTransitioningToFeedback, setIsTransitioningToFeedback] = useState(false);
  const [reviewLeft, setReviewLeft] = useState(false);
  const translateY = useSharedValue(BOTTOM_SHEET_HEIGHT);
  const backdropOpacity = useSharedValue(0);
  const isAnimatingRef = useRef(false);

  const openFeedbackSheet = React.useCallback(() => {
    setIsTransitioningToFeedback(false);
    setShowFeedbackSheet(true);
  }, []);

  // Handle opening animation
  useEffect(() => {
    if (visible && !isTransitioningToFeedback && !showFeedbackSheet) {
      // Reset and animate in
      translateY.value = BOTTOM_SHEET_HEIGHT;
      backdropOpacity.value = 0;
      isAnimatingRef.current = true;
      
      // Animate backdrop
      backdropOpacity.value = withTiming(1, { duration: 300 });
      
      // Animate sheet up
      translateY.value = withSpring(0, {
        damping: 20,
        stiffness: 90,
        mass: 0.8,
      });
    }
  }, [visible, isTransitioningToFeedback, showFeedbackSheet, translateY, backdropOpacity]);

  // Handle closing animation
  useEffect(() => {
    if (!visible && !showFeedbackSheet && !isTransitioningToFeedback) {
      translateY.value = withTiming(BOTTOM_SHEET_HEIGHT, { duration: 300 });
      backdropOpacity.value = withTiming(0, { duration: 300 });
      setIsTransitioningToFeedback(false);
      isAnimatingRef.current = false;
    }
  }, [visible, showFeedbackSheet, isTransitioningToFeedback, translateY, backdropOpacity]);

  const bottomSheetAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
    };
  });

  const backdropAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: backdropOpacity.value,
    };
  });

  const handleNotYet = () => {
    if (isTransitioningToFeedback) return;
    setIsTransitioningToFeedback(true);

    // Close the current bottom sheet first
    onClose();
    
    // Then open feedback sheet after a delay to ensure parent modal closes first
    setTimeout(() => {
      setIsTransitioningToFeedback(false);
      setShowFeedbackSheet(true);
    }, 200);
    
    // Fallback: Force open if state didn't update (iOS safety)
    setTimeout(() => {
      if (!showFeedbackSheet) {
        logger.warn('Fallback: Force opening feedback sheet');
        setShowFeedbackSheet(true);
        setIsTransitioningToFeedback(false);
      }
    }, 400);
  };

  const handleCloseFeedbackSheet = React.useCallback(() => {
    setShowFeedbackSheet(false);
    // Close the parent onboarding bottom sheet after a small delay
    setTimeout(() => {
      onClose();
    }, 100);
  }, [onClose]);

  const handleFeedbackSubmitted = React.useCallback(() => {
    setShowFeedbackSheet(false);
    onClose();
    if (onResetApp) {
      onResetApp();
    }
  }, [onClose, onResetApp]);

  const handleYesLovingIt = () => {
    // Fade out onboarding content immediately
    if (onFadeOutContent) {
      onFadeOutContent();
    }
    
    onClose();
    // Open review bottom sheet after a short delay for smooth transition
    setTimeout(() => {
      setShowReviewSheet(true);
    }, 300);
  };

  const handleCloseReviewSheet = () => {
    setShowReviewSheet(false);
    // Show app store bottom sheet when review sheet is closed without leaving review
    if (!reviewLeft) {
      setTimeout(() => {
        setShowAppStoreSheet(true);
      }, 300);
    }
    // Reset review left flag
    setReviewLeft(false);
    // Notify parent that review sheet is closed so content can fade back in
    if (onReviewSheetClose) {
      onReviewSheetClose();
    }
  };

  const handleLeaveReview = () => {
    // Handle review action (e.g., open app store)
    setReviewLeft(true);
    setShowReviewSheet(false);
    // Note: resetAppState and app store redirect are handled in ReviewBottomSheet
  };

  const handleCloseAppStoreSheet = () => {
    setShowAppStoreSheet(false);
  };

  return (
    <>
      <Modal
        visible={visible}
        transparent={true}
        animationType="none"
        statusBarTranslucent={true}
        onRequestClose={() => {
          // Don't close if transitioning to feedback
          if (!isTransitioningToFeedback) {
            onClose();
          }
        }}
        presentationStyle="overFullScreen"
        hardwareAccelerated={true}
      >
        <View style={styles.modalWrapper} pointerEvents="box-none">
          <TouchableWithoutFeedback
            onPress={isTransitioningToFeedback ? undefined : onClose}
            disabled={isTransitioningToFeedback}
          >
            <Animated.View style={[styles.backdrop, backdropAnimatedStyle]} />
          </TouchableWithoutFeedback>

          <Animated.View 
            style={[styles.bottomSheet, bottomSheetAnimatedStyle]}
            pointerEvents="box-none"
          >
            <SafeAreaView edges={['bottom']} style={styles.content}>
              {/* Handle bar */}
              <View style={styles.handleBar} />

              {/* Logo */}
              <View style={styles.logoContainer}>
                <View style={styles.logoBox}>
                  <Text style={styles.logoText}>RIZON</Text>
                </View>
              </View>

              {/* Title */}
              <Text style={styles.title}>Enjoying Rizon so far?</Text>

              {/* Subtitle */}
              <Text style={styles.subtitle}>
                our feedback helps us build a better money experience.
              </Text>

              {/* Buttons */}
              <View style={styles.buttonsContainer}>
                <TouchableOpacity
                  style={[styles.notYetButton, isTransitioningToFeedback && styles.notYetButtonDisabled]}
                  onPress={handleNotYet}
                  activeOpacity={0.7}
                  disabled={isTransitioningToFeedback}
                >
                  <Text style={styles.notYetButtonText}>Not yet</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.yesButton}
                  onPress={handleYesLovingIt}
                  activeOpacity={0.8}
                >
                  <Text style={styles.yesButtonText}>Yes, loving it</Text>
                </TouchableOpacity>
              </View>
            </SafeAreaView>
          </Animated.View>
        </View>
      </Modal>

      {/* Feedback Bottom Sheet - rendered as separate modal */}
      <FeedbackBottomSheet
        visible={showFeedbackSheet}
        onClose={handleCloseFeedbackSheet}
        userId={userData?.id || null}
        onSubmit={handleFeedbackSubmitted}
      />

      {/* Review Bottom Sheet - rendered as separate modal */}
      <ReviewBottomSheet
        visible={showReviewSheet}
        onClose={handleCloseReviewSheet}
        onLeaveReview={handleLeaveReview}
        onResetApp={onResetApp}
      />

      {/* App Store Bottom Sheet - rendered as separate modal */}
      <AppStoreBottomSheet
        visible={showAppStoreSheet}
        onClose={handleCloseAppStoreSheet}
        onResetApp={onResetApp}
      />
    </>
  );
};

const styles = StyleSheet.create({
  modalWrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  bottomSheet: {
    width: '100%',
    maxWidth: SCREEN_WIDTH,
    height: BOTTOM_SHEET_HEIGHT,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 20,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 10,
  },
  handleBar: {
    width: 40,
    height: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 32,
    marginTop: 8,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoBox: {
    width: 80,
    height: 80,
    backgroundColor: '#FCFF33',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logoText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#000000',
    letterSpacing: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '400',
    color: '#666666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 40,
    paddingHorizontal: 8,
  },
  buttonsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 'auto',
    paddingBottom: 30,
  },
  notYetButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  notYetButtonDisabled: {
    opacity: 0.6,
  },
  notYetButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000000',
  },
  yesButton: {
    flex: 1,
    backgroundColor: '#000000',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  yesButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
  },
});
