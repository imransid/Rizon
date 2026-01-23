/**
 * Test setup and mocks
 */

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => {
  const storage: Record<string, string> = {};
  return {
    __esModule: true,
    default: {
      getItem: jest.fn((key: string) => Promise.resolve(storage[key] || null)),
      setItem: jest.fn((key: string, value: string) => {
        storage[key] = value;
        return Promise.resolve();
      }),
      removeItem: jest.fn((key: string) => {
        delete storage[key];
        return Promise.resolve();
      }),
      clear: jest.fn(() => {
        Object.keys(storage).forEach((key) => delete storage[key]);
        return Promise.resolve();
      }),
    },
  };
});

// Mock react-native-reanimated - create a simple mock to avoid ES module issues
const mockUseAnimatedRef = jest.fn(() => ({ current: null }));
const mockUseSharedValue = jest.fn((init) => ({ value: init }));
const mockUseAnimatedStyle = jest.fn((style) => style);
const mockUseAnimatedScrollHandler = jest.fn((handlers) => {
  return (event: any) => {
    if (handlers.onScroll) {
      handlers.onScroll(event);
    }
  };
});

jest.mock('react-native-reanimated', () => {
  return {
    __esModule: true,
    default: {
      View: 'Animated.View',
      Text: 'Animated.Text',
      Value: jest.fn(() => ({
        setValue: jest.fn(),
        addListener: jest.fn(),
        removeListener: jest.fn(),
      })),
      timing: jest.fn(() => ({
        start: jest.fn((callback) => callback && callback({ finished: true })),
      })),
      sequence: jest.fn((animations) => ({
        start: jest.fn((callback) => callback && callback({ finished: true })),
      })),
      parallel: jest.fn((animations) => ({
        start: jest.fn((callback) => callback && callback({ finished: true })),
      })),
      call: jest.fn(),
      createAnimatedComponent: jest.fn((component) => {
        if (component === 'ScrollView') return 'Animated.ScrollView';
        return component;
      }),
      ScrollView: 'Animated.ScrollView',
      useSharedValue: mockUseSharedValue,
      useAnimatedStyle: mockUseAnimatedStyle,
      useAnimatedRef: mockUseAnimatedRef,
      useAnimatedScrollHandler: mockUseAnimatedScrollHandler,
      withTiming: jest.fn((value) => value),
      withSpring: jest.fn((value) => value),
      withRepeat: jest.fn((animation) => animation),
      withSequence: jest.fn((...animations) => animations[0]),
      withDelay: jest.fn((delay, animation) => animation),
      cancelAnimation: jest.fn(),
      runOnJS: jest.fn((fn) => fn),
      runOnUI: jest.fn((fn) => fn),
      interpolate: jest.fn((value, inputRange, outputRange) => {
        // Simple mock interpolation
        const input = typeof value === 'object' && value.value !== undefined ? value.value : value;
        const inputIndex = inputRange.findIndex((r: number) => r >= input);
        if (inputIndex === -1) return outputRange[outputRange.length - 1];
        if (inputIndex === 0) return outputRange[0];
        return outputRange[inputIndex] || outputRange[0];
      }),
      Extrapolation: {
        IDENTITY: 'identity',
        CLAMP: 'clamp',
        EXTEND: 'extend',
      },
      Easing: {
        linear: jest.fn(),
        ease: jest.fn(),
        quad: jest.fn(),
        cubic: jest.fn(),
        poly: jest.fn(),
        sin: jest.fn(),
        circle: jest.fn(),
        exp: jest.fn(),
        elastic: jest.fn(),
        back: jest.fn(),
        bounce: jest.fn(),
        bezier: jest.fn(),
        in: jest.fn(),
        out: jest.fn(),
        inOut: jest.fn(),
      },
    },
    View: 'Animated.View',
    Text: 'Animated.Text',
    Value: jest.fn(),
    timing: jest.fn(),
    sequence: jest.fn(),
    parallel: jest.fn(),
    call: jest.fn(),
    createAnimatedComponent: jest.fn((component) => component),
    useSharedValue: mockUseSharedValue,
    useAnimatedStyle: mockUseAnimatedStyle,
    useAnimatedRef: mockUseAnimatedRef,
    useAnimatedScrollHandler: mockUseAnimatedScrollHandler,
    withSpring: jest.fn((value) => value),
    withTiming: jest.fn((value) => value),
    runOnJS: jest.fn((fn) => fn),
    interpolate: jest.fn((value, inputRange, outputRange) => {
      const input = typeof value === 'object' && value.value !== undefined ? value.value : value;
      const inputIndex = inputRange.findIndex((r: number) => r >= input);
      if (inputIndex === -1) return outputRange[outputRange.length - 1];
      if (inputIndex === 0) return outputRange[0];
      return outputRange[inputIndex] || outputRange[0];
    }),
    Extrapolation: {
      IDENTITY: 'identity',
      CLAMP: 'clamp',
      EXTEND: 'extend',
    },
  };
});

// Mock react-native-safe-area-context
jest.mock('react-native-safe-area-context', () => {
  return {
    SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
    SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

// Mock DevMenu module to prevent TurboModuleRegistry errors
jest.mock('react-native/src/private/devsupport/devmenu/specs/NativeDevMenu', () => ({
  default: {
    show: jest.fn(),
    reload: jest.fn(),
  },
}));

// Mock NativeDeviceInfo BEFORE react-native is loaded
jest.mock('react-native/src/private/specs_DEPRECATED/modules/NativeDeviceInfo', () => {
  const mockConstants = {
    Dimensions: {
      window: { width: 375, height: 812, scale: 2, fontScale: 1 },
      screen: { width: 375, height: 812, scale: 2, fontScale: 1 },
    },
  };
  
  return {
    __esModule: true,
    default: {
      getConstants: jest.fn(() => mockConstants),
    },
  };
});

// Mock Dimensions module directly
jest.mock('react-native/Libraries/Utilities/Dimensions', () => {
  const mockDimensions = {
    window: { width: 375, height: 812, scale: 2, fontScale: 1 },
    screen: { width: 375, height: 812, scale: 2, fontScale: 1 },
  };
  
  return {
    __esModule: true,
    default: {
      get: jest.fn((dim) => mockDimensions[dim] || mockDimensions.window),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      set: jest.fn(),
    },
    get: jest.fn((dim) => mockDimensions[dim] || mockDimensions.window),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    set: jest.fn(),
  };
});

// Mock TurboModuleRegistry
jest.mock('react-native/Libraries/TurboModule/TurboModuleRegistry', () => {
  const mockTurboModule = {
    show: jest.fn(),
    reload: jest.fn(),
  };
  
  return {
    get: jest.fn(() => undefined),
    getEnforcing: jest.fn(() => mockTurboModule),
  };
});

// Mock Platform - avoid requireActual to prevent native module loading
jest.mock('react-native', () => {
  // Don't use requireActual - it tries to load native modules
  return {
    Platform: {
      OS: 'ios',
      select: jest.fn((dict) => dict.ios),
      Version: 15,
    },
    Linking: {
      canOpenURL: jest.fn(() => Promise.resolve(true)),
      openURL: jest.fn(() => Promise.resolve()),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    },
    Dimensions: {
      get: jest.fn((dim) => {
        if (dim === 'window') {
          return { width: 375, height: 812, scale: 2, fontScale: 1 };
        }
        return { width: 375, height: 812, scale: 2, fontScale: 1 };
      }),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      set: jest.fn(),
    },
    StyleSheet: {
      create: jest.fn((styles) => styles),
      flatten: jest.fn((style) => style),
      compose: jest.fn((style1, style2) => [style1, style2]),
    },
    View: 'View',
    Text: 'Text',
    ScrollView: 'ScrollView',
    TouchableOpacity: 'TouchableOpacity',
    TouchableWithoutFeedback: 'TouchableWithoutFeedback',
    ActivityIndicator: 'ActivityIndicator',
    FlatList: 'FlatList',
    Image: 'Image',
    TextInput: 'TextInput',
    SafeAreaView: 'SafeAreaView',
    StatusBar: 'StatusBar',
    Modal: 'Modal',
    Animated: {
      View: 'Animated.View',
      Text: 'Animated.Text',
      ScrollView: 'Animated.ScrollView',
      Value: jest.fn(),
      timing: jest.fn(),
      sequence: jest.fn(),
      parallel: jest.fn(),
      createAnimatedComponent: jest.fn((component) => {
        if (component === 'ScrollView') return 'Animated.ScrollView';
        return `Animated.${component}`;
      }),
    },
    ImageBackground: 'ImageBackground',
    NativeModules: {},
    NativeEventEmitter: jest.fn().mockImplementation(() => ({
      addListener: jest.fn(),
      removeListener: jest.fn(),
      removeAllListeners: jest.fn(),
    })),
  };
});

// Mock logger
jest.mock('../src/utils/logger', () => ({
  logger: {
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  },
}));

// Mock fetch globally
global.fetch = jest.fn();

// Mock setTimeout/clearTimeout for better test control
jest.useFakeTimers();
