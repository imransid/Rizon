import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useToast, ToastType } from '../../services/ToastService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

/**
 * Component: Toast
 * Modern toast notifications with smooth animations
 */
export const Toast: React.FC = () => {
  const { toasts, hideToast } = useToast();

  if (toasts.length === 0) {
    return null;
  }

  return (
    <View style={styles.container} pointerEvents="box-none">
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onHide={hideToast} />
        ))}
      </SafeAreaView>
    </View>
  );
};

interface ToastItemProps {
  toast: {
    id: string;
    message: string;
    type: ToastType;
    duration?: number;
  };
  onHide: (id: string) => void;
}

const ToastItem: React.FC<ToastItemProps> = ({ toast, onHide }) => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(-100);
  const scale = useSharedValue(0.8);

  const handleHide = React.useCallback(() => {
    opacity.value = withTiming(0, { duration: 250 });
    translateY.value = withTiming(-100, { duration: 250 });
    scale.value = withTiming(0.8, { duration: 250 }, () => {
      runOnJS(onHide)(toast.id);
    });
  }, [toast.id, onHide, opacity, translateY, scale]);

  React.useEffect(() => {
    // Animate in with spring
    opacity.value = withTiming(1, { duration: 300 });
    translateY.value = withSpring(0, {
      damping: 15,
      stiffness: 150,
      mass: 0.8,
    });
    scale.value = withSpring(1, {
      damping: 15,
      stiffness: 150,
      mass: 0.8,
    });

    // Auto-hide after duration
    if (toast.duration && toast.duration > 0) {
      const timer = setTimeout(() => {
        handleHide();
      }, toast.duration);

      return () => clearTimeout(timer);
    }
  }, [toast.duration, handleHide, opacity, translateY, scale]);

  const getToastStyle = () => {
    switch (toast.type) {
      case 'success':
        return styles.successToast;
      case 'error':
        return styles.errorToast;
      case 'info':
      default:
        return styles.infoToast;
    }
  };

  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return '✓';
      case 'error':
        return '✕';
      case 'info':
      default:
        return 'ℹ';
    }
  };

  const getIconContainerStyle = () => {
    switch (toast.type) {
      case 'success':
        return styles.iconContainerSuccess;
      case 'error':
        return styles.iconContainerError;
      case 'info':
      default:
        return styles.iconContainerInfo;
    }
  };

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  return (
    <Animated.View style={[styles.toast, getToastStyle(), animatedStyle]}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={handleHide}
        style={styles.toastContent}
      >
        <View style={[styles.iconContainer, getIconContainerStyle()]}>
          <Text style={styles.icon}>{getIcon()}</Text>
        </View>
        <Text style={styles.toastText}>{toast.message}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    alignItems: 'center',
    pointerEvents: 'box-none',
  },
  safeArea: {
    width: '100%',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 66 : 8,
    paddingHorizontal: 16,
  },
  toast: {
    width: SCREEN_WIDTH - 32,
    maxWidth: 400,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  successToast: {
    backgroundColor: '#FFFFFF',
    borderColor: '#10B981',
    shadowColor: '#10B981',
  },
  errorToast: {
    backgroundColor: '#FFFFFF',
    borderColor: '#EF4444',
    shadowColor: '#EF4444',
  },
  infoToast: {
    backgroundColor: '#FFFFFF',
    borderColor: '#3B82F6',
    shadowColor: '#3B82F6',
  },
  toastContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconContainerSuccess: {
    backgroundColor: '#10B981',
  },
  iconContainerError: {
    backgroundColor: '#EF4444',
  },
  iconContainerInfo: {
    backgroundColor: '#3B82F6',
  },
  icon: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 20,
  },
  toastText: {
    flex: 1,
    color: '#1F2937',
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
    letterSpacing: -0.2,
  },
});
