# Rizon Test Backend

Simple Express server for testing the Rizon onboarding flow.

## 🚀 Quick Start

### Install Dependencies
```bash
cd backend
npm install
```

### Start Server
```bash
npm start
```

Or with auto-reload (requires nodemon):
```bash
npm run dev
```

Server runs on `http://localhost:3000`

## 📋 API Endpoints

### GET /users/:userId
Get user data. If user doesn't exist, creates a newly onboarded user.

**Response:**
```json
{
  "id": "user-123",
  "email": "user@example.com",
  "isOnboarded": true,
  "onboardingCompletedAt": "2024-01-15T10:30:00.000Z"
}
```

### POST /users/:userId/onboard
Simulate onboarding completion for a user.

**Response:**
```json
{
  "id": "user-123",
  "isOnboarded": true,
  "onboardingCompletedAt": "2024-01-15T10:30:00.000Z"
}
```

### POST /feedback
Submit feedback.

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
  "message": "Feedback sent successfully",
  "feedbackId": "1234567890"
}
```

### GET /feedback
Get all submitted feedbacks (for testing).

### GET /users
Get all users (for testing).

### GET /health
Health check endpoint.

## 🧪 Test Users

The server comes with pre-configured test users:

- **user-123**: Newly onboarded (just now)
- **user-old**: Onboarded 25+ hours ago (won't trigger first sheet)
- **user-not-onboarded**: Not onboarded yet

## 🔧 Configuration

Update the React Native app to use this backend:

1. Update `src/config/api.ts`:
```typescript
export const API_CONFIG = {
  BASE_URL: 'http://localhost:3000', // For Android emulator
  // BASE_URL: 'http://10.0.2.2:3000', // Alternative for Android
  // BASE_URL: 'http://localhost:3000', // For iOS simulator
  ENDPOINTS: {
    USER: '/users',
    FEEDBACK: '/feedback',
  },
};
```

2. **Important for Android**: Use `10.0.2.2` instead of `localhost`:
   - Android emulator uses `10.0.2.2` to access host machine's `localhost`
   - iOS simulator can use `localhost` directly

3. Update `ApiService.ts` to remove `__DEV__` check or set it to use real API:
```typescript
// Remove or comment out the __DEV__ check
async getUserData(userId: string): Promise<User> {
  // Remove: if (__DEV__) { ... }
  const response = await fetch(...);
}
```

## 📱 Testing Scenarios

### Scenario 1: Newly Onboarded User
```bash
# Use user-123 or any new userId
curl http://localhost:3000/users/user-123
```

### Scenario 2: Old User (No Sheet)
```bash
curl http://localhost:3000/users/user-old
```

### Scenario 3: Simulate Onboarding
```bash
curl -X POST http://localhost:3000/users/test-user/onboard
```

### Scenario 4: Submit Feedback
```bash
curl -X POST http://localhost:3000/feedback \
  -H "Content-Type: application/json" \
  -d '{"message": "Great app!", "userId": "user-123"}'
```

## 🔍 Debugging

- Check server logs for feedback submissions
- Use `/feedback` endpoint to see all submitted feedbacks
- Use `/users` endpoint to see all users

## ⚠️ Notes

- This is a **test server only** - data is stored in memory
- Server restart clears all data
- No authentication/authorization
- CORS enabled for all origins
