# 🧪 Local Authentication Test Guide

This guide will help you test the local authentication system using AsyncStorage.

## 📱 How to Test

### 1. **Test Signup Flow**
1. Start the app
2. Navigate to signup screen
3. Enter test credentials:
   - **Email**: `test@example.com`
   - **Password**: `password123`
   - **Full Name**: `Test User`
4. Tap "Sign Up"
5. ✅ Should create account and navigate to tabs

### 2. **Test Login Flow**
1. Go back to login screen
2. Enter the same credentials:
   - **Email**: `test@example.com`
   - **Password**: `password123`
3. Tap "Sign In"
4. ✅ Should authenticate and navigate to tabs

### 3. **Test Session Persistence**
1. After successful login, close the app completely
2. Reopen the app
3. ✅ Should automatically log you in (no login screen)

### 4. **Test Logout**
1. Go to Settings tab
2. Find logout/sign out option
3. Tap "Sign Out" button
4. ✅ Should show loader with "Signing Out..." text
5. ✅ Should show confirmation alert "Are you sure you want to sign out?"
6. Tap "Yes" in the alert
7. ✅ Should clear session and navigate to login screen
8. ✅ If tap "Cancel", should stay on settings screen

### 5. **Test Delete Account**
1. Go to Settings tab
2. Scroll down to Account section
3. Tap "Delete Account" button
4. ✅ Should show confirmation alert
5. Tap "Delete" in the alert
6. ✅ Should show loader with "Deleting..." text
7. ✅ Should delete account and navigate to login screen
8. ✅ Should not be able to login with deleted account

### 6. **Test Invalid Credentials**
1. Try logging in with wrong password
2. ✅ Should show error message

### 7. **Test Duplicate Signup**
1. Try signing up with same email again
2. ✅ Should show "User already exists" error

## 🔧 What's Stored Locally

The following data is stored in AsyncStorage:

### User Data
- User ID
- Email address
- Full name
- Password (plain text - for demo only)
- Creation date
- Last login date

### Session Data
- User ID
- Email
- Full name
- Login timestamp
- Expiration timestamp (30 days)

## 📊 Storage Keys Used

```typescript
const STORAGE_KEYS = {
  USERS: 'local_users',           // Array of all users
  CURRENT_USER: 'current_user',   // Currently logged in user
  SESSION: 'user_session',        // Current session data
}
```

## 🚀 Features Implemented

### ✅ **Authentication**
- User signup with email/password
- User login with credentials
- Session management with expiration
- Automatic session restoration on app startup

### ✅ **Data Persistence**
- Users stored in AsyncStorage
- Sessions persist across app restarts
- Profile updates saved locally

### ✅ **Security Features**
- Duplicate email prevention
- Session expiration (30 days)
- Proper session cleanup on logout

### ✅ **Error Handling**
- Invalid credentials handling
- Network error simulation
- User-friendly error messages

## 🧹 Clear Storage (For Testing)

To clear all stored data during testing:

```typescript
// Add this to your app for debugging
import AsyncStorage from '@react-native-async-storage/async-storage';

const clearAllData = async () => {
  await AsyncStorage.multiRemove(['local_users', 'current_user', 'user_session']);
  console.log('All auth data cleared');
};
```

## 📝 Test Scenarios

### Scenario 1: New User Journey
1. Fresh app install
2. Sign up with new account
3. Complete onboarding
4. Use app features
5. Close and reopen app
6. Should stay logged in

### Scenario 2: Returning User Journey
1. Open app with existing session
2. Should auto-login
3. Use app normally
4. Logout when done

### Scenario 3: Multiple Users
1. Sign up user 1
2. Logout
3. Sign up user 2
4. Logout
5. Login as user 1
6. Should work independently

## 🔍 Debug Information

Check console logs for:
- `"Checking for existing session..."`
- `"Found existing session for user: [email]"`
- `"Creating new user: [email]"`
- `"User authenticated successfully: [email]"`
- `"Session cleared successfully"`

## ⚠️ Important Notes

1. **Passwords are stored in plain text** - This is for demo purposes only
2. **Data is device-specific** - No cloud sync
3. **Sessions expire after 30 days** - User needs to login again
4. **No password recovery** - Users must remember their passwords

## 🎯 Expected Behavior

- **First time**: Splash → Login → Signup → Tabs
- **Returning user**: Splash → Tabs (auto-login)
- **After logout**: Tabs → Login
- **Invalid login**: Login → Error message → Stay on login

---

**Ready to test!** 🚀 Start your app and follow the test scenarios above.
