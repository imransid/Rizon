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
  Image,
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
const BOTTOM_SHEET_HEIGHT = SCREEN_HEIGHT * 0.4;

interface AppStoreBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  onResetApp?: () => void;
}

/**
 * View: AppStoreBottomSheet
 * Basic bottom sheet with image and button that redirects to app store/google play
 */
export const AppStoreBottomSheet: React.FC<AppStoreBottomSheetProps> = ({
  visible,
  onClose,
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

  const handleOpenAppStore = async () => {
    // Reset app state first if provided
    if (onResetApp) {
      onResetApp();
    }

    // Close the bottom sheet
    onClose();

    // Open app store based on platform with fallback
    try {
      let primaryUrl = '';
      let fallbackUrl = '';

      if (Platform.OS === 'ios') {
        // iOS App Store - Update with our actual app ID
        const APP_STORE_ID = '6738702000'; // Replace with our actual App Store ID
        // Use https:// as primary (most reliable)
        primaryUrl = `https://apps.apple.com/app/id${APP_STORE_ID}`;
        // Fallback to itms-apps:// (opens App Store app directly)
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

            {/* Image Container */}
            <View style={styles.imageContainer}>
              <View style={styles.imageWrapper}>
                {/* Placeholder for image - replace with actual image source */}
                <View style={styles.imagePlaceholder}>
                  <Text style={styles.imagePlaceholderText}>📱</Text>
                </View>
                {/* Uncomment and use when you have the actual image:
                <Image
                  source={require('../../../assets/images/app-store-image.png')}
                  style={styles.image}
                  resizeMode="contain"
                />
                */}
              </View>
            </View>

            {/* Call-to-Action Button */}
            <TouchableOpacity
              style={styles.appStoreButton}
              onPress={handleOpenAppStore}
              activeOpacity={0.8}
            >
              <Text style={styles.appStoreButtonText}>
                {Platform.OS === 'ios' ? 'Open App Store' : 'Open Play Store'}
              </Text>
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
    justifyContent: 'center',
  },
  handleBar: {
    width: 40,
    height: 4,
    backgroundColor: '#D1D1D6',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 32,
    marginTop: 8,
  },
  imageContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
    flex: 1,
  },
  imageWrapper: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholder: {
    width: 120,
    height: 120,
    backgroundColor: '#F5F5F5',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  imagePlaceholderText: {
    fontSize: 48,
  },
  image: {
    width: 120,
    height: 120,
    borderRadius: 16,
  },
  appStoreButton: {
    width: '100%',
    backgroundColor: '#000000',
    borderRadius: 30,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    marginTop: 'auto',
  },
  appStoreButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
});
