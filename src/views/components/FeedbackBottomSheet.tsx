import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  TouchableWithoutFeedback,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { socketService } from '../../services/SocketService';
import { apiService } from '../../services/ApiService';
import { RizonInput } from './RizonInput';
import { useToast } from '../../services/ToastService';
import { logger } from '../../utils/logger';
import { FEEDBACK_LIMITS } from '../../constants/config';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');
const BOTTOM_SHEET_HEIGHT = SCREEN_HEIGHT * 0.42;

interface FeedbackBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  userId: string | null;
  onSubmit?: () => void;
}

/**
 * View: FeedbackBottomSheet
 * Completely rewritten to prevent TextInput crashes
 * TextInput is in a static View, completely isolated from animations
 */
const FeedbackBottomSheetComponent: React.FC<FeedbackBottomSheetProps> = ({
  visible,
  onClose,
  userId,
  onSubmit,
}) => {
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const { showToast } = useToast();

  const translateY = useSharedValue(BOTTOM_SHEET_HEIGHT);
  const backdropOpacity = useSharedValue(0);
  const textInputRef = useRef<TextInput>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (visible) {
      // Reset state
      setFeedback('');
      setIsSubmitting(false);
      setSubmitSuccess(false);

      // Ensure initial position is off-screen
      translateY.value = BOTTOM_SHEET_HEIGHT;
      backdropOpacity.value = 0;

      // Animate in
      backdropOpacity.value = withTiming(1, { duration: 200 });
      setTimeout(() => {
        translateY.value = withSpring(0, {
          damping: 25,
          stiffness: 100,
        });
        setTimeout(() => {
          textInputRef.current?.focus();
        }, 400);
      }, 100);
    } else {
      translateY.value = withTiming(BOTTOM_SHEET_HEIGHT, { duration: 250 });
      backdropOpacity.value = withTiming(0, { duration: 250 });
      // Reset state after animation completes
      setTimeout(() => {
        if (isMountedRef.current) {
          setFeedback('');
          setIsSubmitting(false);
          setSubmitSuccess(false);
        }
      }, 300);
    }
  }, [visible, translateY, backdropOpacity]);

  const bottomSheetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const backdropAnimatedStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  // Text handler - direct state update
  const handleTextChange = (text: string) => {
    if (!isSubmitting) {
      setFeedback(text || '');
    }
  };

  // Submit handler - ensures request completes before closing, prevents race conditions
  const handleSendFeedback = async () => {
    // Prevent multiple submissions
    if (!feedback.trim() || !userId || isSubmitting || submitSuccess) {
      return;
    }

    // Set submitting state immediately to prevent double submissions
    setIsSubmitting(true);
    setSubmitSuccess(false);

    // Store the feedback text before async operation to prevent race conditions
    const feedbackToSend = feedback.trim();
    const currentUserId = userId;

    try {
      let result;

      // Try socket.io first
      try {
        logger.debug('Attempting to send feedback via socket.io');
        result = await socketService.sendFeedback(feedbackToSend, currentUserId);
        logger.debug('Feedback sent successfully via socket.io');
      } catch (socketError) {
        // Fallback to HTTP API if socket fails
        logger.warn('Socket.io failed, falling back to HTTP API:', socketError);
        try {
          result = await apiService.sendFeedback(feedbackToSend, currentUserId);
          logger.debug('Feedback sent successfully via HTTP API');
        } catch (httpError) {
          logger.error('HTTP API also failed:', httpError);
          throw new Error('Failed to send feedback via both socket.io and HTTP');
        }
      }

      // Verify success before any state updates
      if (!result || !result.success) {
        throw new Error(result?.message || 'Failed to send feedback');
      }

      // Request completed successfully - now update UI state
      // Check if component is still mounted before updating state
      if (!isMountedRef.current) {
        logger.warn('Component unmounted during request, but feedback was sent successfully');
        return;
      }

      // Mark as successful and reset state
      setSubmitSuccess(true);
      setFeedback('');
      setIsSubmitting(false);

      // Show success toast
      showToast('Feedback sent successfully!', 'success', 2000);

      // Call onSubmit callback if provided
      if (onSubmit) {
        onSubmit();
      }

      // Close modal after a short delay to allow user to see success state
      // The request has already fully completed at this point, so closing is safe
      setTimeout(() => {
        // Double-check component is still mounted before closing
        if (isMountedRef.current) {
          onClose();
        }
      }, 300);
    } catch (error) {
      logger.error('Error sending feedback:', error);

      // Check if component is still mounted before updating state
      if (!isMountedRef.current) {
        logger.warn('Component unmounted during failed request');
        return;
      }

      // Reset state on error - allow user to retry
      setIsSubmitting(false);
      setSubmitSuccess(false);

      // Show error toast to inform user
      const errorMessage = error instanceof Error
        ? error.message
        : 'Failed to send feedback. Please try again.';
      showToast(errorMessage, 'error', 3000);

      // Don't close modal on error - let user see the error and try again
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="none"
      statusBarTranslucent={true}
      onRequestClose={() => {
        // Prevent closing while submitting to avoid race conditions
        if (!isSubmitting) {
          onClose();
        }
      }}
      presentationStyle="overFullScreen"
      hardwareAccelerated={true}
    >
      <View style={styles.modalWrapper}>
        <TouchableWithoutFeedback
          onPress={() => {
            // Prevent closing while submitting to avoid race conditions
            if (!isSubmitting) {
              onClose();
            }
          }}
        >
          <Animated.View style={[styles.backdrop, backdropAnimatedStyle]} />
        </TouchableWithoutFeedback>

        {/* Animated container - but content inside is static */}
        <Animated.View style={[styles.bottomSheet, bottomSheetAnimatedStyle]}>
          {/* Static content container - NO animations here */}
          <View style={styles.staticContent}>
            <SafeAreaView edges={['bottom']} style={styles.safeArea}>
              <View style={styles.handleBar} />
              <Text style={styles.title}>Help us improve Rizon</Text>
              <Text style={styles.instructions}>
                Tell us what didn't feel right, we read every message.
              </Text>

              {/* Custom Rizon Input Component */}
              <View style={styles.inputContainer}>
                <RizonInput
                  ref={textInputRef}
                  placeholder="Type our feedback here..."
                  multiline={true}
                  value={feedback}
                  onChangeText={handleTextChange}
                  editable={!isSubmitting && !submitSuccess}
                  blurOnSubmit={false}
                  returnKeyType="default"
                  maxLength={FEEDBACK_LIMITS.MAX_LENGTH}
                />
              </View>

              <TouchableOpacity
                style={[styles.sendButton, (feedback.trim().length === 0 || isSubmitting || !userId) && styles.sendButtonDisabled]}
                onPress={handleSendFeedback}
                activeOpacity={0.8}
                disabled={feedback.trim().length === 0 || isSubmitting || !userId}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.sendButtonText}>Send feedback</Text>
                )}
              </TouchableOpacity>
            </SafeAreaView>
          </View>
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
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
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
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 20,
  },
  staticContent: {
    flex: 1,
    width: '100%',
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 10,
  },
  handleBar: {
    width: 40,
    height: 4,
    backgroundColor: '#D0D0D0',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 28,
    marginTop: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
    textAlign: 'left',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  instructions: {
    fontSize: 16,
    fontWeight: '400',
    color: '#999999',
    textAlign: 'left',
    lineHeight: 22,
    marginBottom: 24,
  },
  inputContainer: {
    marginBottom: 20,
    width: '100%',
  },
  sendButton: {
    width: '100%',
    backgroundColor: '#000000',
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    marginBottom: 10,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
  },
});

export const FeedbackBottomSheet = FeedbackBottomSheetComponent;
