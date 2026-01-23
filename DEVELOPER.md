# Rizon Developer Documentation

Complete guide for developers working on the Rizon mobile application.

## 📋 Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Project Structure](#project-structure)
3. [Getting Started](#getting-started)
4. [Development Workflow](#development-workflow)
5. [Code Organization](#code-organization)
6. [Architecture Patterns](#architecture-patterns)
7. [Services Documentation](#services-documentation)
8. [API Reference](#api-reference)
9. [State Management](#state-management)
10. [Testing](#testing)
11. [Debugging](#debugging)
12. [Performance Optimization](#performance-optimization)
13. [Deployment](#deployment)
14. [Troubleshooting](#troubleshooting)
15. [Contributing](#contributing)

---

## 🏗️ Architecture Overview

Rizon follows the **MVVM (Model-View-ViewModel)** architecture pattern, providing clear separation of concerns and maintainable code structure.

### Architecture Layers

```
┌─────────────────────────────────────────────────────────┐
│                      View Layer                          │
│  (React Components - OnboardingView, BottomSheets)      │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                   ViewModel Layer                        │
│  (Business Logic - OnboardingViewModel, FeedbackViewModel)│
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                    Service Layer                         │
│  (ApiService, SocketService, ToastService)              │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                     Model Layer                          │
│  (Data Structures - OnboardingSlide, User)              │
└─────────────────────────────────────────────────────────┘
```

### Key Principles

1. **Separation of Concerns**: Each layer has a specific responsibility
2. **Single Responsibility**: Each class/component does one thing well
3. **Dependency Injection**: Services are injected as singletons
4. **Reactive State**: ViewModels manage state reactively using React hooks
5. **Type Safety**: Full TypeScript coverage for compile-time safety

---

## 📁 Project Structure

```
rizon/
├── android/                    # Android native code
│   ├── app/
│   │   ├── src/main/
│   │   │   ├── AndroidManifest.xml
│   │   │   ├── java/com/rizon/
│   │   │   └── res/
│   │   └── build.gradle
│   └── build.gradle
│
├── ios/                        # iOS native code
│   ├── rizon/
│   │   ├── AppDelegate.swift
│   │   ├── Info.plist
│   │   └── Images.xcassets/
│   ├── rizon.xcodeproj/
│   └── Podfile
│
├── src/                        # Source code
│   ├── constants/              # App-wide constants
│   │   └── config.ts           # Timeouts, thresholds, storage keys
│   │
│   ├── models/                 # Data models and types
│   │   └── OnboardingSlide.ts  # Onboarding slide data structure
│   │
│   ├── services/               # Service layer (API, Socket, Storage)
│   │   ├── ApiService.ts       # HTTP API client
│   │   ├── SocketService.ts    # Socket.IO client
│   │   └── ToastService.tsx    # Toast notification service
│   │
│   ├── utils/                  # Utility functions
│   │   └── logger.ts           # Logging utility
│   │
│   ├── viewmodels/             # ViewModels (business logic)
│   │   ├── OnboardingViewModel.ts
│   │   └── FeedbackViewModel.ts
│   │
│   ├── views/                  # React components (View layer)
│   │   ├── components/         # Reusable components
│   │   │   ├── AppStoreBottomSheet.tsx
│   │   │   ├── FeedbackBottomSheet.tsx
│   │   │   ├── NextButton.tsx
│   │   │   ├── OnboardingBottomSheet.tsx
│   │   │   ├── OnboardingSlide.tsx
│   │   │   ├── PaginationDots.tsx
│   │   │   ├── ReviewBottomSheet.tsx
│   │   │   ├── RizonInput.tsx
│   │   │   └── Toast.tsx
│   │   └── OnboardingView.tsx  # Main onboarding screen
│   │
│   └── index.ts                # Entry point exports
│
├── assets/                     # Static assets
│   └── images/
│       └── background.webp
│
├── backend/                    # Test backend server
│   ├── server.js               # Express + Socket.IO server
│   ├── package.json
│   └── README.md
│
├── App.tsx                     # Root component
├── index.js                    # App entry point
├── package.json                # Dependencies and scripts
├── tsconfig.json               # TypeScript configuration
├── babel.config.js             # Babel configuration
├── metro.config.js             # Metro bundler configuration
├── README.md                   # User-facing documentation
└── DEVELOPER.md                # This file
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** >= 20.0.0
- **npm** or **yarn**
- **React Native CLI** (not Expo)
- **Android Studio** (for Android development)
- **Xcode** (for iOS development, macOS only)
- **CocoaPods** (for iOS dependencies)
- **Java Development Kit (JDK)** 17 or higher

### Initial Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd rizon
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **iOS Setup** (macOS only)
   ```bash
   cd ios
   bundle install
   bundle exec pod install
   cd ..
   ```

4. **Start Metro Bundler**
   ```bash
   npm start
   ```

5. **Run the app**
   ```bash
   # Android
   npm run android
   
   # iOS
   npm run ios
   ```

### Backend Setup (Optional)

For local development and testing:

```bash
cd backend
npm install
npm start
```

The backend server runs on `http://localhost:3000`

---

## 🔄 Development Workflow

### Daily Development

1. **Start Metro Bundler** (in one terminal)
   ```bash
   npm start
   ```

2. **Start Backend** (optional, in another terminal)
   ```bash
   cd backend && npm start
   ```

3. **Run App** (in another terminal or IDE)
   ```bash
   npm run android  # or npm run ios
   ```

4. **Make Changes**: Files auto-reload with Fast Refresh

### Code Quality

- **Linting**: `npm run lint`
- **Type Checking**: TypeScript compiler runs automatically
- **Formatting**: Prettier is configured (format on save recommended)

### Git Workflow

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make changes and commit: `git commit -m "feat: description"`
3. Push and create PR: `git push origin feature/your-feature`

---

## 📦 Code Organization

### Models (`src/models/`)

Models define data structures and types. They are pure TypeScript interfaces/types.

**Example:**
```typescript
// src/models/OnboardingSlide.ts
export interface OnboardingSlide {
  title: string;
  description: string;
  icon: string;
}
```

**Guidelines:**
- Keep models simple and focused
- Use TypeScript interfaces for object shapes
- Export types that are used across the app
- Avoid business logic in models

### Services (`src/services/`)

Services handle external communication and side effects:
- API calls (HTTP)
- Socket.IO communication
- Local storage (AsyncStorage)
- Third-party integrations

**Service Pattern:**
```typescript
class MyService {
  // Private properties
  private config: Config;
  
  // Public methods
  async fetchData(): Promise<Data> {
    // Implementation
  }
  
  // Private helper methods
  private helperMethod(): void {
    // Implementation
  }
}

// Export singleton
export const myService = new MyService();
```

**Guidelines:**
- Services are singletons (one instance per app)
- Handle errors gracefully
- Use logger for debugging
- Return typed promises
- Keep services focused on one responsibility

### ViewModels (`src/viewmodels/`)

ViewModels contain business logic and state management. They use React hooks.

**ViewModel Pattern:**
```typescript
export const useMyViewModel = () => {
  // State
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Refs for animations
  const animatedValue = useSharedValue(0);
  
  // Effects
  useEffect(() => {
    // Side effects
  }, []);
  
  // Callbacks
  const handleAction = useCallback(() => {
    // Business logic
  }, []);
  
  // Return state and handlers
  return {
    data,
    loading,
    handleAction,
  };
};
```

**Guidelines:**
- Use custom hooks for ViewModels
- Keep business logic separate from UI
- Use `useCallback` for event handlers
- Use `useRef` for values that don't trigger re-renders
- Return only what the View needs

### Views (`src/views/`)

Views are React components that render UI. They should be as "dumb" as possible.

**View Pattern:**
```typescript
export const MyView: React.FC = () => {
  const { data, loading, handleAction } = useMyViewModel();
  
  return (
    <View>
      {loading ? <Loading /> : <Content data={data} />}
      <Button onPress={handleAction} />
    </View>
  );
};
```

**Guidelines:**
- Views should be presentational
- Extract reusable components to `components/`
- Use ViewModels for business logic
- Keep components small and focused
- Use TypeScript for props

### Constants (`src/constants/`)

Centralized configuration and constants.

**Example:**
```typescript
// src/constants/config.ts
export const TIMEOUTS = {
  API_REQUEST: 10000,
  SOCKET_CONNECTION: 5000,
} as const;

export const STORAGE_KEYS = {
  USER_DATA: '@rizon:userData',
} as const;
```

**Guidelines:**
- Group related constants
- Use `as const` for type safety
- Document complex constants
- Keep magic numbers out of code

### Utils (`src/utils/`)

Pure utility functions with no side effects.

**Example:**
```typescript
// src/utils/logger.ts
export const logger = {
  debug: (message: string, ...args: any[]) => {
    if (__DEV__) console.log(message, ...args);
  },
  // ...
};
```

**Guidelines:**
- Keep functions pure when possible
- Export as named exports
- Document complex utilities
- Test utilities thoroughly

---

## 🎯 Architecture Patterns

### MVVM Pattern

**Model**: Data structures (`src/models/`)
- Pure TypeScript interfaces
- No business logic
- Shared across layers

**View**: UI components (`src/views/`)
- React components
- Minimal logic
- Receives props from ViewModel

**ViewModel**: Business logic (`src/viewmodels/`)
- Custom React hooks
- State management
- Orchestrates services
- Returns state and handlers

**Service**: External communication (`src/services/`)
- API calls
- Socket.IO
- Storage
- Third-party integrations

### Service Layer Pattern

All external communication goes through services:

```typescript
// ✅ Good: Use service
const user = await apiService.getUserData(userId);

// ❌ Bad: Direct fetch in ViewModel
const response = await fetch(url);
```

### Singleton Pattern

Services are singletons:

```typescript
// ✅ Good: Singleton
export const apiService = new ApiService();

// Usage
import { apiService } from '../services/ApiService';
```

### Dependency Injection

Services are injected, not instantiated in ViewModels:

```typescript
// ✅ Good: Use imported service
import { apiService } from '../services/ApiService';

// ❌ Bad: Create new instance
const api = new ApiService();
```

---

## 🔌 Services Documentation

### ApiService

Handles all HTTP API communication.

**Location:** `src/services/ApiService.ts`

**Methods:**

```typescript
// Get user data
async getUserData(userId: string): Promise<User>

// Check if user was recently onboarded
isRecentlyOnboarded(onboardingCompletedAt: string | null): boolean

// Submit feedback
async sendFeedback(message: string, userId: string): Promise<FeedbackResponse>
```

**Configuration:**
- Automatically detects platform (Android/iOS)
- Android: `http://10.0.2.2:3000`
- iOS: `http://localhost:3000`
- Override: Set `DEV_API_URL_OVERRIDE` constant

**Error Handling:**
- Throws errors that should be caught by ViewModels
- Logs errors using logger
- Returns typed responses

### SocketService

Manages Socket.IO connection and real-time communication.

**Location:** `src/services/SocketService.ts`

**Methods:**

```typescript
// Connection management
connect(): void
disconnect(): void
get connected(): boolean

// User events
emitUserOnboarded(userId: string, timestamp?: string): void
registerUser(userId: string): void

// Event listeners
onOnboardingReply(callback: (data: OnboardingReplyData) => void): void
offOnboardingReply(): void
onOnboardingNotification(callback: (data: OnboardingReplyData) => void): void
offOnboardingNotification(): void

// Feedback
sendFeedback(message: string, userId: string): Promise<FeedbackResponse>
```

**Socket Events:**

**Client → Server:**
- `user:onboarded` - User completed onboarding
- `user:register` - Register userId with socket
- `feedback:send` - Send feedback message

**Server → Client:**
- `user:onboarded:reply` - Confirmation of onboarding
- `user:onboarded:notification` - Backend-initiated notification
- `feedback:reply` - Feedback submission response
- `feedback:error` - Feedback submission error

**Connection Management:**
- Auto-reconnects on disconnect
- Handles connection errors gracefully
- Waits for connection before emitting events

**Configuration:**
- Same URL logic as ApiService
- Override: Set `DEV_SOCKET_URL_OVERRIDE` constant

### ToastService

Manages toast notifications.

**Location:** `src/services/ToastService.tsx`

**Usage:**
```typescript
import { useToast } from '../services/ToastService';

const { showToast } = useToast();
showToast('Message', 'success'); // or 'error', 'info'
```

**Types:**
- `success` - Green toast
- `error` - Red toast
- `info` - Blue toast

---

## 📡 API Reference

### Backend API Endpoints

**Base URL:**
- Development: `http://localhost:3000` (iOS) or `http://10.0.2.2:3000` (Android)
- Production: Update in `ApiService.ts` and `SocketService.ts`

#### GET /users/:userId

Get user data. Creates user if doesn't exist.

**Response:**
```json
{
  "id": "user-123",
  "email": "user@example.com",
  "isOnboarded": true,
  "onboardingCompletedAt": "2024-01-15T10:30:00.000Z"
}
```

#### POST /users/:userId/onboard

Simulate onboarding completion.

**Response:**
```json
{
  "id": "user-123",
  "isOnboarded": true,
  "onboardingCompletedAt": "2024-01-15T10:30:00.000Z"
}
```

#### POST /feedback

Submit feedback (HTTP fallback).

**Request:**
```json
{
  "message": "Great app!",
  "userId": "user-123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Feedback received",
  "feedbackId": "feedback-1234567890"
}
```

#### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "ok"
}
```

### Socket.IO Events

#### Client Events

**user:onboarded**
```typescript
socket.emit('user:onboarded', {
  userId: string,
  timestamp: string // ISO string
});
```

**user:register**
```typescript
socket.emit('user:register', {
  userId: string
});
```

**feedback:send**
```typescript
socket.emit('feedback:send', {
  message: string,
  userId: string,
  timestamp: string
});
```

#### Server Events

**user:onboarded:reply**
```typescript
{
  success: boolean,
  message: string,
  user: {
    id: string,
    email: string,
    isOnboarded: boolean,
    onboardingCompletedAt: string | null
  },
  timestamp: string
}
```

**user:onboarded:notification**
```typescript
// Same structure as user:onboarded:reply
```

**feedback:reply**
```typescript
{
  success: boolean,
  message: string,
  feedbackId?: string
}
```

**feedback:error**
```typescript
{
  message: string
}
```

---

## 🎛️ State Management

### ViewModel State

ViewModels use React hooks for state management:

```typescript
// Simple state
const [data, setData] = useState<Data | null>(null);

// Complex state
const [status, setStatus] = useState<{
  loading: boolean;
  success: boolean;
  error: string | null;
}>({
  loading: false,
  success: false,
  error: null,
});
```

### Animation State

Use Reanimated shared values for animations:

```typescript
const scrollX = useSharedValue(0);
const opacity = useSharedValue(1);

// Update in worklet
scrollX.value = withSpring(100);
```

### Persistent Storage

Use AsyncStorage for persistence:

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../constants/config';

// Save
await AsyncStorage.setItem(STORAGE_KEYS.BOTTOM_SHEET_SHOWN, 'true');

// Load
const value = await AsyncStorage.getItem(STORAGE_KEYS.BOTTOM_SHEET_SHOWN);
```

### State Flow

```
User Action
    ↓
View Component (onPress, etc.)
    ↓
ViewModel Handler (useCallback)
    ↓
Service Call (apiService, socketService)
    ↓
State Update (setState)
    ↓
View Re-render
```

---

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test
# or
yarn test

# Run tests in watch mode
npm test -- --watch

# Run tests with coverage
npm test -- --coverage

# Run specific test file
npm test -- ApiService.test.ts

# Run tests matching a pattern
npm test -- --testNamePattern="should fetch user data"
```

### Test Suite Overview

The project includes **82 comprehensive tests** covering:

- ✅ **Services** (ApiService, SocketService, ToastService)
- ✅ **ViewModels** (OnboardingViewModel, FeedbackViewModel)
- ✅ **Components** (RizonInput, App)
- ✅ **Constants** (Configuration validation)
- ✅ **Integration** (Full user flows)

**Current Status:** All 82 tests passing ✅

### Test Structure

Tests mirror the source structure:

```
src/
  services/
    ApiService.ts
  viewmodels/
    OnboardingViewModel.ts
__tests__/
  services/
    ApiService.test.ts
  viewmodels/
    OnboardingViewModel.test.tsx
  components/
    RizonInput.test.tsx
  constants/
    config.test.ts
  setup.ts              # Global test setup and mocks
  App.test.tsx
```

### Test Setup (`__tests__/setup.ts`)

The test setup file (`__tests__/setup.ts`) provides comprehensive mocks for:

**React Native Modules:**
- Core components (View, Text, ScrollView, Modal, etc.)
- Platform API
- Dimensions API
- Linking API
- Native modules (DeviceInfo, TurboModuleRegistry, etc.)

**React Native Reanimated:**
- All animation hooks (useSharedValue, useAnimatedStyle, etc.)
- Animation functions (withSpring, withTiming, interpolate, etc.)
- Animated components (Animated.View, Animated.ScrollView, etc.)

**External Libraries:**
- Socket.IO client
- AsyncStorage
- React Native Safe Area Context

**Global Mocks:**
- Fetch API
- Logger utility
- Timer functions (when using fake timers)

### Testing Guidelines

#### 1. Unit Tests

Test services and utilities in isolation with mocked dependencies:

```typescript
import { apiService } from '../services/ApiService';

describe('ApiService', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  it('should fetch user data', async () => {
    const mockUser = { id: '123', email: 'test@example.com' };
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => mockUser,
    });

    const user = await apiService.getUserData('123');
    expect(user).toEqual(mockUser);
  });
});
```

#### 2. ViewModel Tests

Test ViewModels using React Hooks Testing Library:

```typescript
import { renderHook, act } from '@testing-library/react-hooks';
import { useOnboardingViewModel } from '../viewmodels/OnboardingViewModel';

describe('OnboardingViewModel', () => {
  it('should initialize with default state', () => {
    const { result } = renderHook(() => useOnboardingViewModel());
    
    expect(result.current.currentIndex).toBe(0);
    expect(result.current.userId).toBeTruthy();
  });
});
```

**Important Notes:**
- Use `jest.useRealTimers()` for async operations
- Use `jest.useFakeTimers()` for timer-dependent code
- Always wrap state updates in `act()`
- Wait for async operations with `await act(async () => { ... })`

#### 3. Component Tests

Test React components with React Native Testing Library:

```typescript
import { render, fireEvent } from '@testing-library/react-native';
import { RizonInput } from '../components/RizonInput';

describe('RizonInput', () => {
  it('should handle text input', () => {
    const onChangeText = jest.fn();
    const { getByPlaceholderText } = render(
      <RizonInput placeholder="Enter text" onChangeText={onChangeText} />
    );
    
    fireEvent.changeText(getByPlaceholderText('Enter text'), 'Hello');
    expect(onChangeText).toHaveBeenCalledWith('Hello');
  });
});
```

#### 4. Mock Services

Always mock external services:

```typescript
jest.mock('../services/SocketService', () => ({
  socketService: {
    connect: jest.fn(),
    emitUserOnboarded: jest.fn(),
    // ... other methods
  },
}));
```

### Timer Management in Tests

The test suite uses both fake and real timers depending on the test:

```typescript
describe('MyTest', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    // Only run pending timers if fake timers are active
    const hasFakeTimers = typeof (jest as any).getTimerCount === 'function';
    if (hasFakeTimers) {
      try {
        jest.runOnlyPendingTimers();
      } catch (e) {
        // Ignore errors
      }
    }
    jest.useFakeTimers();
  });

  it('should handle async operations', async () => {
    jest.useRealTimers(); // Use real timers for async operations
    
    // Test async code
    
    jest.useFakeTimers(); // Restore fake timers
  });
});
```

### Best Practices

1. **Mock External Dependencies**: Always mock React Native modules, Socket.IO, AsyncStorage, etc.
2. **Test Both Success and Error Cases**: Ensure error handling is tested
3. **Use Descriptive Test Names**: Test names should clearly describe what is being tested
4. **Keep Tests Isolated**: Each test should be independent and not rely on other tests
5. **Clean Up After Tests**: Reset mocks and state in `beforeEach`/`afterEach`
6. **Test User Interactions**: Test how users interact with components, not implementation details
7. **Wait for Async Operations**: Always wait for promises and state updates
8. **Use TypeScript**: All tests should be written in TypeScript for type safety

### Common Test Patterns

#### Testing Async Operations

```typescript
it('should handle async operation', async () => {
  jest.useRealTimers();
  
  const { result, waitForNextUpdate } = renderHook(() => useMyViewModel());
  
  // Wait for initialization
  try {
    await waitForNextUpdate({ timeout: 1000 });
  } catch (e) {
    // Hook might have already updated
  }
  
  // Wait for async operations
  await act(async () => {
    await new Promise(resolve => setTimeout(resolve, 100));
  });
  
  expect(result.current.data).toBeDefined();
  
  jest.useFakeTimers();
});
```

#### Testing State Updates

```typescript
it('should update state on action', async () => {
  const { result } = renderHook(() => useMyViewModel());
  
  act(() => {
    result.current.handleAction();
  });
  
  await act(async () => {
    await new Promise(resolve => setTimeout(resolve, 50));
  });
  
  expect(result.current.state).toBe(expectedValue);
});
```

#### Testing Socket Events

```typescript
it('should handle socket event', async () => {
  const { result, waitForNextUpdate } = renderHook(() => useMyViewModel());
  
  // Wait for hook to initialize and set up listeners
  await act(async () => {
    await new Promise(resolve => setTimeout(resolve, 10));
  });
  
  // Get the callback passed to socket service
  expect((socketService.onEvent as jest.Mock).mock.calls.length).toBeGreaterThan(0);
  const callback = (socketService.onEvent as jest.Mock).mock.calls[0][0];
  
  // Trigger the callback
  act(() => {
    callback({ data: 'test' });
  });
  
  // Wait for state updates
  await act(async () => {
    await new Promise(resolve => setTimeout(resolve, 50));
  });
  
  expect(result.current.data).toBe('test');
});
```

### Debugging Tests

If a test fails:

1. **Check the error message**: Jest provides detailed error messages
2. **Run the test in isolation**: `npm test -- --testNamePattern="test name"`
3. **Add console.logs**: Temporarily add logs to understand flow
4. **Check mocks**: Ensure all mocks are set up correctly
5. **Verify async handling**: Ensure all async operations are properly awaited
6. **Check timer state**: Verify fake/real timers are used correctly

### Test Coverage Goals

Aim for:
- **Services**: 90%+ coverage
- **ViewModels**: 85%+ coverage
- **Components**: 80%+ coverage
- **Utilities**: 95%+ coverage

Run coverage report:
```bash
npm test -- --coverage
```

---

## 🐛 Debugging

### Logging

Use the logger utility:

```typescript
import { logger } from '../utils/logger';

logger.debug('Debug message', data);
logger.info('Info message');
logger.warn('Warning message');
logger.error('Error message', error);
```

**Note:** Logs are automatically disabled in production (except errors).

### React Native Debugger

1. Enable remote debugging in the app
2. Open Chrome DevTools
3. Use React DevTools extension

### Network Debugging

**Android:**
```bash
adb reverse tcp:3000 tcp:3000
```

**iOS:**
- Use `localhost` directly in simulator
- For physical device, use machine IP

### Common Debugging Scenarios

**Socket not connecting:**
1. Check backend is running
2. Verify URL in `SocketService.ts`
3. Check network connectivity
4. Review socket logs

**API calls failing:**
1. Verify backend is running
2. Check URL in `ApiService.ts`
3. Review network tab in debugger
4. Check CORS settings

**Animations not working:**
1. Ensure Reanimated is properly configured
2. Check worklet syntax
3. Verify shared values are updated

---

## ⚡ Performance Optimization

### React Native Reanimated

Use worklets for animations:

```typescript
// ✅ Good: Worklet
const animatedStyle = useAnimatedStyle(() => {
  return {
    opacity: scrollX.value,
  };
});

// ❌ Bad: Regular function
const style = {
  opacity: scrollX.value, // Won't animate
};
```

### Memoization

Use `useCallback` and `useMemo` appropriately:

```typescript
// ✅ Good: Memoized callback
const handlePress = useCallback(() => {
  // Handler logic
}, [dependencies]);

// ✅ Good: Memoized value
const expensiveValue = useMemo(() => {
  return computeExpensiveValue(data);
}, [data]);
```

### List Optimization

For long lists, use `FlatList`:

```typescript
<FlatList
  data={items}
  renderItem={({ item }) => <Item data={item} />}
  keyExtractor={(item) => item.id}
  removeClippedSubviews={true}
  maxToRenderPerBatch={10}
/>
```

### Image Optimization

- Use WebP format when possible
- Optimize image sizes
- Use `resizeMode` appropriately

---

## 🚢 Deployment

### Android

1. **Generate Keystore**
   ```bash
   keytool -genkeypair -v -storetype PKCS12 -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
   ```

2. **Configure Gradle**
   - Add keystore config to `android/gradle.properties`
   - Update `android/app/build.gradle`

3. **Build APK**
   ```bash
   cd android
   ./gradlew assembleRelease
   ```

4. **Build AAB** (for Play Store)
   ```bash
   ./gradlew bundleRelease
   ```

### iOS

1. **Configure Signing**
   - Open `ios/rizon.xcworkspace` in Xcode
   - Configure signing in project settings

2. **Build Archive**
   - Product → Archive in Xcode
   - Distribute to App Store

### Environment Configuration

Update production URLs:

```typescript
// src/services/ApiService.ts
private get BASE_URL(): string {
  if (!__DEV__) return 'https://api.production.com'; // Update this
  // ...
}

// src/services/SocketService.ts
private get SERVER_URL(): string {
  if (!__DEV__) return 'https://api.production.com'; // Update this
  // ...
}
```

---

## 🔧 Troubleshooting

### Metro Bundler Issues

**Clear cache:**
```bash
npm start -- --reset-cache
```

**Clear watchman:**
```bash
watchman watch-del-all
```

### Android Issues

**Clean build:**
```bash
cd android
./gradlew clean
cd ..
npm run android
```

**Check Android SDK:**
- Ensure Android SDK is installed
- Verify `ANDROID_HOME` is set
- Check SDK version compatibility

### iOS Issues

**Reinstall pods:**
```bash
cd ios
rm -rf Pods Podfile.lock
pod install
cd ..
```

**Clean Xcode build:**
- Product → Clean Build Folder (Cmd+Shift+K)
- Delete DerivedData

### Socket Connection Issues

1. **Verify backend is running**
   ```bash
   curl http://localhost:3000/health
   ```

2. **Check URL configuration**
   - Android: `http://10.0.2.2:3000`
   - iOS: `http://localhost:3000`
   - Physical device: Use machine IP

3. **Check firewall/network**
   - Ensure port 3000 is not blocked
   - Verify device and computer are on same network

### TypeScript Errors

**Clear TypeScript cache:**
```bash
rm -rf node_modules/.cache
```

**Restart TypeScript server:**
- In VS Code: Cmd+Shift+P → "TypeScript: Restart TS Server"

---

## 🤝 Contributing

### Code Style

- Follow existing code patterns
- Use TypeScript for all new code
- Keep functions small and focused
- Add JSDoc comments for public APIs

### Commit Messages

Use conventional commits:

```
feat: Add new feature
fix: Fix bug
docs: Update documentation
style: Code style changes
refactor: Code refactoring
test: Add tests
chore: Maintenance tasks
```

### Pull Request Process

1. Create feature branch from `main`
2. Make changes with tests
3. Ensure all tests pass
4. Update documentation if needed
5. Create PR with clear description
6. Request review

### Code Review Guidelines

- Review for correctness and performance
- Check for security issues
- Ensure tests are adequate
- Verify documentation is updated
- Check code style consistency

---

## 📚 Additional Resources

### React Native

- [Official Documentation](https://reactnative.dev)
- [React Native Reanimated](https://docs.swmansion.com/react-native-reanimated/)
- [React Native Performance](https://reactnative.dev/docs/performance)

### TypeScript

- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [React TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/)

### Socket.IO

- [Socket.IO Documentation](https://socket.io/docs/v4)
- [Socket.IO Client API](https://socket.io/docs/v4/client-api/)

### Tools

- [React Native Debugger](https://github.com/jhen0409/react-native-debugger)
- [Flipper](https://fbflipper.com/) - Platform debugging
- [React DevTools](https://react.dev/learn/react-developer-tools)

---

## 📝 Notes

### Development vs Production

The app uses `__DEV__` flag to distinguish environments:

```typescript
if (__DEV__) {
  // Development-only code
  logger.debug('Debug message');
}
```

### Platform-Specific Code

Use Platform API for platform differences:

```typescript
import { Platform } from 'react-native';

if (Platform.OS === 'ios') {
  // iOS-specific code
} else {
  // Android-specific code
}
```

### AsyncStorage Limitations

- AsyncStorage is asynchronous
- Always use `await` or `.then()`
- Handle errors appropriately
- Keys should be namespaced (e.g., `@rizon:key`)

---

---

## 📊 Test Suite Status

**Current Status:** ✅ All 82 tests passing

**Test Coverage:**
- Services: Comprehensive coverage of ApiService, SocketService, ToastService
- ViewModels: Full coverage of OnboardingViewModel and FeedbackViewModel
- Components: RizonInput and App component tests
- Constants: Configuration validation tests
- Integration: End-to-end flow tests

**Key Testing Features:**
- Comprehensive mocks for React Native and external libraries
- Proper timer management (fake/real timers)
- Async operation handling
- State update testing
- Socket event simulation
- Error case coverage

**Last Updated:** January 2025
**Maintained by:** Rizon Development Team
