# Rizon

A modern React Native mobile application featuring an elegant onboarding experience with real-time backend communication using Socket.IO and HTTP APIs.

## 📱 Overview

Rizon is a React Native application built with TypeScript that demonstrates a sophisticated onboarding flow with:
- Beautiful animated onboarding slides with glass morphism effects
- Real-time communication via Socket.IO
- RESTful API integration
- MVVM architecture pattern
- Cross-platform support (iOS & Android)

## 📖 Documentation

- **[Developer Documentation](./DEVELOPER.md)** - Comprehensive guide for developers including architecture, API reference, testing, and more
- **[Backend Documentation](./backend/README.md)** - Backend server setup and API documentation

## ✨ Features

- **Animated Onboarding Flow**: Smooth, interactive onboarding slides with parallax effects
- **Glass Morphism UI**: Modern glassmorphic design with animated overlays
- **Real-time Communication**: Socket.IO integration for instant backend notifications
- **Bottom Sheet Modals**: Elegant bottom sheets for onboarding completion, feedback, reviews, and app store redirects
- **Toast Notifications**: Context-based toast notification system with multiple types (success, error, info)
- **User Feedback System**: Integrated feedback collection with validation and submission
- **Persistent Storage**: AsyncStorage for user data and preferences
- **MVVM Architecture**: Clean separation of concerns with ViewModels
- **TypeScript**: Full type safety throughout the application
- **Platform-specific Configuration**: Automatic URL handling for Android/iOS
- **Logging System**: Centralized logging utility for debugging and monitoring

## 🏗️ Architecture

This project follows the **MVVM (Model-View-ViewModel)** architecture pattern:

```
┌─────────────┐
│    View     │  (React Components)
│             │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  ViewModel  │  (Business Logic & State)
│             │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Service   │  (API, Socket, Storage)
│             │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│    Model    │  (Data Structures)
└─────────────┘
```

### Key Components

- **Views**: React components (`OnboardingView`, `OnboardingSlide`, bottom sheets, etc.)
- **ViewModels**: Business logic and state management (`OnboardingViewModel`, `FeedbackViewModel`)
- **Services**: API calls, Socket.IO, storage, and toast notifications (`ApiService`, `SocketService`, `ToastService`)
- **Models**: Data structures and types (`OnboardingSlide`)
- **Utilities**: Logging and configuration (`logger`, `config`)

## 🛠️ Tech Stack

- **React Native** 0.83.1
- **React** 19.2.0
- **TypeScript** 5.8.3
- **React Native Reanimated** 4.2.1 - Smooth animations
- **Socket.IO Client** 4.7.2 - Real-time communication
- **AsyncStorage** 1.23.1 - Local data persistence
- **React Native Safe Area Context** 5.5.2 - Safe area handling
- **React Native Worklets** 0.7.2 - Performance optimizations

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** >= 20.0.0
- **npm** or **yarn**
- **React Native development environment**:
  - [React Native CLI](https://reactnative.dev/docs/environment-setup)
  - Android Studio (for Android development)
  - Xcode (for iOS development, macOS only)
- **CocoaPods** (for iOS dependencies)

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd rizon
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install
# or
yarn install

# For iOS, install CocoaPods dependencies
cd ios
bundle install
bundle exec pod install
cd ..
```

### 3. Start Metro Bundler

```bash
npm start
# or
yarn start
```

### 4. Run the Application

#### Android

```bash
npm run android
# or
yarn android
```

#### iOS

```bash
npm run ios
# or
yarn ios
```

## 🔧 Backend Setup

The project includes a test backend server for development and testing.

### Quick Start

```bash
cd backend
npm install
npm start
```

The backend server will run on `http://localhost:3000`

### Backend Features

- **HTTP REST API**: User data endpoints
- **Socket.IO Server**: Real-time event handling
- **In-memory Storage**: Test data persistence (resets on restart)

### API Endpoints

- `GET /users/:userId` - Get user data
- `POST /users/:userId/onboard` - Simulate onboarding completion
- `POST /users/:userId/feedback` - Submit user feedback
- `GET /health` - Health check

### Socket.IO Events

**Client → Server:**
- `user:onboarded` - Emit when user completes onboarding
- `user:register` - Register userId with socket connection

**Server → Client:**
- `user:onboarded:reply` - Confirmation of onboarding completion
- `user:onboarded:notification` - Backend-initiated notification

For detailed backend documentation, see [backend/README.md](./backend/README.md).

## 📁 Project Structure

```
rizon/
├── android/                 # Android native code
├── ios/                     # iOS native code
├── backend/                 # Backend server (development/testing)
├── src/
│   ├── constants/          # App constants and configuration
│   │   └── config.ts
│   ├── models/             # Data models
│   │   └── OnboardingSlide.ts
│   ├── services/           # API, Socket, Storage, Toast services
│   │   ├── ApiService.ts
│   │   ├── SocketService.ts
│   │   └── ToastService.tsx
│   ├── utils/              # Utility functions
│   │   └── logger.ts
│   ├── viewmodels/         # Business logic & state
│   │   ├── OnboardingViewModel.ts
│   │   └── FeedbackViewModel.ts
│   ├── views/              # React components
│   │   ├── components/
│   │   │   ├── AppStoreBottomSheet.tsx
│   │   │   ├── FeedbackBottomSheet.tsx
│   │   │   ├── NextButton.tsx
│   │   │   ├── OnboardingBottomSheet.tsx
│   │   │   ├── OnboardingSlide.tsx
│   │   │   ├── PaginationDots.tsx
│   │   │   ├── ReviewBottomSheet.tsx
│   │   │   ├── RizonInput.tsx
│   │   │   └── Toast.tsx
│   │   └── OnboardingView.tsx
│   └── index.ts
├── assets/                 # Images and static assets
├── App.tsx                 # Root component
├── package.json
└── README.md
```

## ⚙️ Configuration

### API Configuration

The app automatically detects the platform and uses appropriate URLs:

- **Android Emulator**: `http://10.0.2.2:3000`
- **iOS Simulator**: `http://localhost:3000`
- **Physical Device**: Set `DEV_API_URL_OVERRIDE` in `ApiService.ts` and `SocketService.ts`

To use a physical device, update the override constants:

```typescript
// In src/services/ApiService.ts and SocketService.ts
const DEV_API_URL_OVERRIDE = 'http://192.168.1.100:3000'; // our machine's IP
```

### Environment Variables

The app uses `__DEV__` flag to determine development vs production mode. In production, update the base URLs in:
- `src/services/ApiService.ts`
- `src/services/SocketService.ts`

### Constants Configuration

Application constants are centralized in `src/constants/config.ts`:
- Timeouts (onboarding, socket connection, feedback)
- Animation durations
- Storage keys
- Feedback validation limits
- Recently onboarded threshold

Modify these values to adjust app behavior without changing business logic.

## 🎨 Key Features Explained

### Onboarding Flow

1. User sees animated onboarding slides with glass morphism effects
2. Swipes through slides or taps "Next" button
3. On final slide, tapping "Get Started" emits `user:onboarded` event via Socket.IO
4. Backend confirms and sends notification
5. OnboardingBottomSheet appears with user information and action buttons
6. User can navigate to feedback, review, or app store flows from the bottom sheet

### Bottom Sheet System

The app features multiple bottom sheets for different purposes:

1. **OnboardingBottomSheet**: Main bottom sheet that appears after onboarding completion
   - Shows user information
   - Contains navigation to feedback, review, and app store flows
   - Appears when:
     - User completes onboarding (via Socket.IO event)
     - User was recently onboarded (within 5 minutes) on app launch
     - Backend sends a notification event
   - Shown only once per user (tracked via AsyncStorage)

2. **FeedbackBottomSheet**: Collects user feedback
   - Text input with character limit validation
   - Submission to backend API
   - Success/error state handling

3. **ReviewBottomSheet**: Prompts users to leave app store reviews
   - Platform-specific app store links
   - Dismissal and state management

4. **AppStoreBottomSheet**: Handles app store redirects
   - Deep linking support
   - Platform detection (iOS/Android)

### Real-time Communication

- **Socket.IO Connection**: Established on app launch
- **User Registration**: User ID is registered with socket for targeted notifications
- **Event Listeners**: Handles both client-initiated and server-initiated events
- **Automatic Reconnection**: Handles connection drops gracefully

### Toast Notification System

- **Context-based**: ToastProvider wraps the app for global toast access
- **Multiple Types**: Success, error, and info toasts
- **Auto-dismiss**: Configurable duration with automatic removal
- **Multiple Toasts**: Supports displaying multiple toasts simultaneously
- **Usage**: Access via `useToast()` hook in any component

## 🧪 Testing

The project includes a comprehensive test suite with **82 tests** covering all major components, services, and ViewModels.

### Running Tests

```bash
# Run all tests
npm test
# or
yarn test

# Run tests in watch mode
npm test -- --watch
# or
yarn test --watch

# Run tests with coverage
npm test -- --coverage
# or
yarn test -- --coverage

# Run linting
npm run lint
# or
yarn lint
```

### Test Coverage

The test suite includes:

- **Services Tests**: ApiService, SocketService, ToastService
- **ViewModel Tests**: OnboardingViewModel, FeedbackViewModel
- **Component Tests**: RizonInput, App
- **Constants Tests**: Configuration validation
- **Integration Tests**: Full onboarding flow, socket communication, feedback submission

### Test Structure

Tests are organized to mirror the source structure:

```
__tests__/
├── services/
│   ├── ApiService.test.ts
│   ├── SocketService.test.ts
│   └── ToastService.test.tsx
├── viewmodels/
│   ├── OnboardingViewModel.test.tsx
│   └── FeedbackViewModel.test.tsx
├── components/
│   └── RizonInput.test.tsx
├── constants/
│   └── config.test.ts
├── App.test.tsx
└── setup.ts
```

### Test Setup

The test suite includes comprehensive mocks for:
- React Native components and modules
- React Native Reanimated (animations)
- Socket.IO client
- AsyncStorage
- Native modules (Dimensions, Platform, etc.)

All tests use Jest with React Native Testing Library and React Hooks Testing Library.

### Writing Tests

When adding new features, ensure you:
1. Write tests for new services and ViewModels
2. Mock external dependencies
3. Test both success and error cases
4. Follow the existing test patterns
5. Ensure all tests pass before submitting PRs

## 🐛 Troubleshooting

### Metro Bundler Issues

```bash
# Clear Metro cache
npm start -- --reset-cache
```

### Android Issues

- Ensure Android emulator is running or device is connected
- Check that `ANDROID_HOME` is set correctly
- Try `./android/gradlew clean` in the `android` directory

### iOS Issues

- Run `cd ios && pod install` after installing dependencies
- Clean build folder in Xcode: `Product > Clean Build Folder`
- Ensure CocoaPods is up to date: `sudo gem install cocoapods`

### Socket Connection Issues

- Verify backend server is running
- Check network connectivity
- For physical devices, ensure correct IP address in override constants
- Check console logs for connection errors

### Backend Connection Issues

- Verify backend is running on port 3000
- Check firewall settings
- For Android emulator, ensure using `10.0.2.2` instead of `localhost`
- For iOS simulator, `localhost` should work

## 📝 Development Workflow

1. **Start Metro Bundler**: `npm start`
2. **Start Backend** (optional): `cd backend && npm start`
3. **Run App**: `npm run android` or `npm run ios`
4. **Make Changes**: Files auto-reload with Fast Refresh
5. **Test**: Verify onboarding flow, socket communication, toast notifications, and feedback submission

### Debugging Tips

- Use the built-in `logger` utility (`src/utils/logger.ts`) for consistent logging
- Check Metro bundler console for JavaScript errors
- Use React Native Debugger or Chrome DevTools for debugging
- Enable verbose logging in development mode

## 🔐 Security Notes

⚠️ **Important**: The current backend implementation is for **development/testing only**:
- No authentication/authorization
- CORS enabled for all origins
- In-memory storage (data lost on restart)
- No input validation

For production, implement:
- Proper authentication
- Input validation
- Secure storage
- Environment-based configuration
- Rate limiting

## 📚 Learn More

- [React Native Documentation](https://reactnative.dev)
- [React Native Reanimated](https://docs.swmansion.com/react-native-reanimated/)
- [Socket.IO Documentation](https://socket.io/docs/v4)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)
- [Jest Testing Framework](https://jestjs.io/)
- [React Native Testing Library](https://callstack.github.io/react-native-testing-library/)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

[Add our license here]

## 👥 Authors

[Add author information here]

---

**Built with ❤️ using React Native**
