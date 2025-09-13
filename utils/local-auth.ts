import AsyncStorage from '@react-native-async-storage/async-storage';

// Storage keys
const STORAGE_KEYS = {
  USERS: 'local_users',
  CURRENT_USER: 'current_user',
  SESSION: 'user_session',
} as const;

// User interface
export interface LocalUser {
  id: string;
  email: string;
  fullName?: string;
  password: string; // In real app, this would be hashed
  createdAt: string;
  lastLoginAt?: string;
}

// Session interface
export interface LocalSession {
  userId: string;
  email: string;
  fullName?: string;
  loginAt: string;
  expiresAt: string;
}

// Get all users from storage
export const getUsers = async (): Promise<LocalUser[]> => {
  try {
    const usersJson = await AsyncStorage.getItem(STORAGE_KEYS.USERS);
    return usersJson ? JSON.parse(usersJson) : [];
  } catch (error) {
    console.error('Error getting users:', error);
    return [];
  }
};

// Save users to storage
export const saveUsers = async (users: LocalUser[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  } catch (error) {
    console.error('Error saving users:', error);
  }
};

// Create a new user
export const createUser = async (email: string, password: string, fullName?: string): Promise<{ user: LocalUser | null; error: string | null }> => {
  try {
    const users = await getUsers();
    
    // Check if user already exists
    const existingUser = users.find(user => user.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      return { user: null, error: 'User with this email already exists' };
    }

    // Create new user
    const newUser: LocalUser = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      email: email.toLowerCase(),
      fullName: fullName?.trim(),
      password, // In production, hash this password
      createdAt: new Date().toISOString(),
    };

    // Add user to storage
    users.push(newUser);
    await saveUsers(users);

    console.log('User created successfully:', newUser.email);
    return { user: newUser, error: null };
  } catch (error) {
    console.error('Error creating user:', error);
    return { user: null, error: 'Failed to create user' };
  }
};

// Authenticate user
export const authenticateUser = async (email: string, password: string): Promise<{ user: LocalUser | null; error: string | null }> => {
  try {
    const users = await getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user) {
      return { user: null, error: 'User not found' };
    }

    if (user.password !== password) {
      return { user: null, error: 'Invalid password' };
    }

    // Update last login
    user.lastLoginAt = new Date().toISOString();
    await saveUsers(users);

    console.log('User authenticated successfully:', user.email);
    return { user, error: null };
  } catch (error) {
    console.error('Error authenticating user:', error);
    return { user: null, error: 'Authentication failed' };
  }
};

// Create session
export const createSession = async (user: LocalUser): Promise<LocalSession> => {
  const session: LocalSession = {
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
    loginAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
  };

  try {
    await AsyncStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    console.log('Session created successfully');
    return session;
  } catch (error) {
    console.error('Error creating session:', error);
    throw error;
  }
};

// Get current session
export const getCurrentSession = async (): Promise<LocalSession | null> => {
  try {
    const sessionJson = await AsyncStorage.getItem(STORAGE_KEYS.SESSION);
    if (!sessionJson) return null;

    const session: LocalSession = JSON.parse(sessionJson);
    
    // Check if session is expired
    const now = new Date();
    const expiresAt = new Date(session.expiresAt);
    
    if (now > expiresAt) {
      console.log('Session expired, clearing...');
      await clearSession();
      return null;
    }

    return session;
  } catch (error) {
    console.error('Error getting session:', error);
    return null;
  }
};

// Get current user
export const getCurrentUser = async (): Promise<LocalUser | null> => {
  try {
    const userJson = await AsyncStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return userJson ? JSON.parse(userJson) : null;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
};

// Clear session and current user
export const clearSession = async (): Promise<void> => {
  try {
    await AsyncStorage.multiRemove([STORAGE_KEYS.SESSION, STORAGE_KEYS.CURRENT_USER]);
    console.log('Session cleared successfully');
  } catch (error) {
    console.error('Error clearing session:', error);
  }
};

// Update user profile
export const updateUserProfile = async (userId: string, updates: Partial<Omit<LocalUser, 'id' | 'email' | 'password'>>): Promise<{ success: boolean; error: string | null }> => {
  try {
    const users = await getUsers();
    const userIndex = users.findIndex(user => user.id === userId);
    
    if (userIndex === -1) {
      return { success: false, error: 'User not found' };
    }

    // Update user
    users[userIndex] = { ...users[userIndex], ...updates };
    await saveUsers(users);

    // Update current user if it's the same user
    const currentUser = await getCurrentUser();
    if (currentUser && currentUser.id === userId) {
      await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(users[userIndex]));
    }

    console.log('User profile updated successfully');
    return { success: true, error: null };
  } catch (error) {
    console.error('Error updating user profile:', error);
    return { success: false, error: 'Failed to update profile' };
  }
};

// Check if user exists
export const userExists = async (email: string): Promise<boolean> => {
  try {
    const users = await getUsers();
    return users.some(user => user.email.toLowerCase() === email.toLowerCase());
  } catch (error) {
    console.error('Error checking if user exists:', error);
    return false;
  }
};

// Get user by email
export const getUserByEmail = async (email: string): Promise<LocalUser | null> => {
  try {
    const users = await getUsers();
    return users.find(user => user.email.toLowerCase() === email.toLowerCase()) || null;
  } catch (error) {
    console.error('Error getting user by email:', error);
    return null;
  }
};

// Delete user account
export const deleteUserAccount = async (userId: string): Promise<{ success: boolean; error: string | null }> => {
  try {
    console.log('Deleting user account:', userId);
    
    // Get all users
    const users = await getUsers();
    const userIndex = users.findIndex(user => user.id === userId);
    
    if (userIndex === -1) {
      return { success: false, error: 'User not found' };
    }

    // Remove user from the array
    users.splice(userIndex, 1);
    
    // Save updated users array
    await saveUsers(users);
    
    // Clear current session and user data
    await clearSession();
    
    console.log('User account deleted successfully');
    return { success: true, error: null };
  } catch (error) {
    console.error('Error deleting user account:', error);
    return { success: false, error: 'Failed to delete account' };
  }
};
