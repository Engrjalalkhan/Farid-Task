export type FastingState = 'idle' | 'fasting' | 'eating';

export type FastingSession = {
  id: string;
  protocolId: string;
  startTime: number;
  endTime: number | null;
  targetEndTime: number;
  completed: boolean;
  state: FastingState;
};

export type WaterIntake = {
  id: string;
  timestamp: number;
  amount: number; // in ml
};

export type DailyWaterIntake = {
  date: string; // YYYY-MM-DD
  total: number; // in ml
  entries: WaterIntake[];
};

export type UserSettings = {
  name: string;
  dailyWaterGoal: number; // in ml
  defaultProtocolId: string;
  weightUnit: 'kg' | 'lb';
  notifications: boolean;
  age?: number;
  height?: number; // in cm
  gender?: 'male' | 'female' | 'other';
  activityLevel?: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  goals?: string[];
};

export type WeightEntry = {
  id: string;
  timestamp: number;
  weight: number; // in kg or lb based on user preference
  notes?: string;
};

export type BodyMeasurement = {
  id: string;
  timestamp: number;
  waist?: number; // in cm
  chest?: number; // in cm
  hips?: number; // in cm
  arms?: number; // in cm
  thighs?: number; // in cm
  bodyFat?: number; // percentage
  notes?: string;
};

export type FastingPlan = {
  id: string;
  name: string;
  description: string;
  protocolId: string;
  duration: number; // in days
  goals: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  recommendations: string[];
};

export type AICoachMessage = {
  id: string;
  timestamp: number;
  type: 'recommendation' | 'motivation' | 'tip' | 'warning';
  title: string;
  message: string;
  actionable?: boolean;
  action?: string;
};

export type FastingReminder = {
  id: string;
  title: string;
  time: string; // HH:MM format
  enabled: boolean;
  days: number[]; // 0-6, Sunday = 0
  type: 'start_fast' | 'end_fast' | 'custom';
  protocolId?: string;
  notificationId?: string;
  createdAt: number;
};

export type RecommendedTime = {
  id: string;
  name: string;
  time: string; // HH:MM format
  description: string;
  category: 'common' | 'sunrise' | 'religious' | 'custom';
  protocolId?: string;
};

export type UserProfile = {
  personalInfo: UserSettings;
  currentPlan?: FastingPlan;
  weightHistory: WeightEntry[];
  measurementHistory: BodyMeasurement[];
  coachMessages: AICoachMessage[];
};