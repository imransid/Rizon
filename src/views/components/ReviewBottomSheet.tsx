import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  TouchableWithoutFeedback,
  Platform,
  Linking,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { logger } from '../../utils/logger';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');
const BOTTOM_SHEET_HEIGHT = SCREEN_HEIGHT * 0.45;

interface ReviewBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  onLeaveReview?: () => void;
  onResetApp?: () => void;
}

/**
 * View: ReviewBottomSheet
 * Bottom sheet for requesting app review - pixel perfect design
 */
export const ReviewBottomSheet: React.FC<ReviewBottomSheetProps> = ({
  visible,
  onClose,
  onLeaveReview,
  onResetApp,
}) => {
  const translateY = useSharedValue(BOTTOM_SHEET_HEIGHT);
  const backdropOpacity = useSharedValue(0);
  const isAnimatingRef = useRef(false);

  // Handle opening animation
  useEffect(() => {
    if (visible) {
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
  }, [visible, translateY, backdropOpacity]);

  // Handle closing animation
  useEffect(() => {
    if (!visible) {
      translateY.value = withTiming(BOTTOM_SHEET_HEIGHT, { duration: 300 });
      backdropOpacity.value = withTiming(0, { duration: 300 });
      isAnimatingRef.current = false;
    }
  }, [visible, translateY, backdropOpacity]);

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

  const handleLeaveReview = async () => {
    // Reset app state first
    if (onResetApp) {
      onResetApp();
    }

    // Close the bottom sheet
    onClose();

    // Call the original onLeaveReview callback if provided
    if (onLeaveReview) {
      onLeaveReview();
    }

    // Open app store based on platform with fallback
    try {
      let primaryUrl = '';
      let fallbackUrl = '';

      if (Platform.OS === 'ios') {
        // iOS App Store - Update with our actual app ID
        const APP_STORE_ID = '6738702000'; // Replace with our actual App Store ID
        // Use https:// as primary (most reliable, works with review parameter)
        primaryUrl = `https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`;
        // Fallback to itms-apps:// (opens App Store app directly, but review param may not work)
        fallbackUrl = `itms-apps://itunes.apple.com/app/id${APP_STORE_ID}`;
      } else if (Platform.OS === 'android') {
        // Android Play Store - Update with our actual package name
        const PACKAGE_NAME = 'com.rizon'; // Replace with our actual package name
        // Try market:// first (opens Play Store app directly)
        primaryUrl = `market://details?id=${PACKAGE_NAME}`;
        // Fallback to https:// (opens in browser, then redirects to Play Store)
        fallbackUrl = `https://play.google.com/store/apps/details?id=${PACKAGE_NAME}`;
      }

      if (primaryUrl) {
        // Try primary URL first (app-specific scheme)
        try {
          const canOpen = await Linking.canOpenURL(primaryUrl);
          if (canOpen) {
            await Linking.openURL(primaryUrl);
            logger.debug('Opened app store with primary URL');
            return;
          }
        } catch (error) {
          logger.warn('Primary URL failed, trying fallback:', error);
        }

        // Fallback to https URL
        if (fallbackUrl) {
          try {
            const canOpenFallback = await Linking.canOpenURL(fallbackUrl);
            if (canOpenFallback) {
              await Linking.openURL(fallbackUrl);
              logger.debug('Opened app store with fallback URL');
            } else {
              logger.warn('Cannot open fallback URL');
            }
          } catch (error) {
            logger.error('Error opening fallback URL:', error);
          }
        }
      }
    } catch (error) {
      logger.error('Error opening app store:', error);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="none"
      statusBarTranslucent={true}
      onRequestClose={onClose}
      presentationStyle="overFullScreen"
      hardwareAccelerated={true}
    >
      <View style={styles.modalWrapper} pointerEvents="box-none">
        <TouchableWithoutFeedback onPress={onClose}>
          <Animated.View style={[styles.backdrop, backdropAnimatedStyle]} />
        </TouchableWithoutFeedback>

        <Animated.View
          style={[styles.bottomSheet, bottomSheetAnimatedStyle]}
          pointerEvents="box-none"
        >
          <SafeAreaView edges={['bottom']} style={styles.content}>
            {/* Grab Handle */}
            <View style={styles.handleBar} />

            {/* Icon Badge Container */}
            <View style={styles.iconContainer}>
              <View style={styles.badgeBackground}>
                {/* Star badge with checkmark - pixel perfect design */}
                <View style={styles.badgeContent}>
                  {/* Star outline using border trick */}
                  <View style={styles.starOutline}>
                    <Text style={styles.starText}>★</Text>
                  </View>
                  {/* Checkmark overlay */}
                  <View style={styles.checkmarkContainer}>
                    <View style={styles.checkmarkStem} />
                    <View style={styles.checkmarkHook} />
                  </View>
                </View>
              </View>
            </View>

            {/* Title */}
            <Text style={styles.title}>Got a minute to help us grow?</Text>

            {/* Description */}
            <Text style={styles.description}>
              It takes less than a minute and helps us a lot.
            </Text>

            {/* Call-to-Action Button */}
            <TouchableOpacity
              style={styles.reviewButton}
              onPress={handleLeaveReview}
              activeOpacity={0.8}
            >
              <Text style={styles.reviewButtonText}>Leave a review</Text>
            </TouchableOpacity>
          </SafeAreaView>
        </Animated.View>
      </View>
    </Modal>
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
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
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
    paddingBottom: 34,
    alignItems: 'center',
  },
  handleBar: {
    width: 40,
    height: 4,
    backgroundColor: '#D1D1D6', // Light grey grab handle
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 36,
    marginTop: 8,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 28,
  },
  badgeBackground: {
    width: 80,
    height: 80,
    backgroundColor: '#1E3A8A', // Dark blue background (#1E3A8A is a good dark blue)
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  badgeContent: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  starOutline: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
  },
  starText: {
    fontSize: 44,
    color: '#E8E8E8', // Light silver/metallic color for better visibility
    fontWeight: '300',
    textShadowColor: 'rgba(255, 255, 255, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
    lineHeight: 48,
  },
  checkmarkContainer: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    zIndex: 1,
    marginTop: 6,
  },
  checkmarkStem: {
    position: 'absolute',
    width: 3.5,
    height: 11,
    backgroundColor: '#E8E8E8',
    borderRadius: 1.75,
    left: 5,
    top: 3,
    transform: [{ rotate: '-45deg' }],
  },
  checkmarkHook: {
    position: 'absolute',
    width: 3.5,
    height: 15,
    backgroundColor: '#E8E8E8',
    borderRadius: 1.75,
    right: 4,
    top: 1,
    transform: [{ rotate: '45deg' }],
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 10,
    letterSpacing: -0.3,
    paddingHorizontal: 8,
    lineHeight: 30,
  },
  description: {
    fontSize: 16,
    fontWeight: '400',
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 36,
    paddingHorizontal: 8,
  },
  reviewButton: {
    width: '100%',
    backgroundColor: '#000000',
    borderRadius: 30, // Extremely rounded corners for pill shape
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    marginTop: 'auto',
  },
  reviewButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
});
