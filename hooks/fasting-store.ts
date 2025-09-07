import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery, useMutation } from '@tanstack/react-query';
import createContextHook from '@nkzw/create-context-hook';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { FastingSession, FastingState, DailyWaterIntake, UserSettings, WeightEntry, BodyMeasurement, FastingPlan, AICoachMessage, UserProfile, FastingReminder } from '@/types/fasting';
import { fastingProtocols, fastingPlans } from '@/constants/fasting';
import { getDateString } from '@/utils/time';

// Storage keys
const FASTING_SESSION_KEY = 'fasting_session';
const FASTING_HISTORY_KEY = 'fasting_history';
const WATER_INTAKE_KEY = 'water_intake';
const USER_SETTINGS_KEY = 'user_settings';
const WEIGHT_HISTORY_KEY = 'weight_history';
const MEASUREMENT_HISTORY_KEY = 'measurement_history';
const COACH_MESSAGES_KEY = 'coach_messages';
const CURRENT_PLAN_KEY = 'current_plan';
const REMINDERS_KEY = 'fasting_reminders';

// Default settings
const defaultSettings: UserSettings = {
  name: '',
  dailyWaterGoal: 2000, // 2 liters
  defaultProtocolId: '16-8',
  weightUnit: 'kg',
  notifications: true,
};

export const [FastingProvider, useFasting] = createContextHook(() => {
  // Current fasting session
  const [currentSession, setCurrentSession] = useState<FastingSession | null>(null);
  
  // Fasting history
  const [fastingHistory, setFastingHistory] = useState<FastingSession[]>([]);
  
  // Water intake
  const [waterIntake, setWaterIntake] = useState<DailyWaterIntake[]>([]);
  
  // User settings
  const [settings, setSettings] = useState<UserSettings>(defaultSettings);
  
  // Weight tracking
  const [weightHistory, setWeightHistory] = useState<WeightEntry[]>([]);
  
  // Body measurements
  const [measurementHistory, setMeasurementHistory] = useState<BodyMeasurement[]>([]);
  
  // AI Coach messages
  const [coachMessages, setCoachMessages] = useState<AICoachMessage[]>([]);
  
  // Current fasting plan
  const [currentPlan, setCurrentPlan] = useState<FastingPlan | null>(null);
  
  // Fasting reminders
  const [reminders, setReminders] = useState<FastingReminder[]>([]);

  // Load data from storage
  const dataQuery = useQuery({
    queryKey: ['fasting-data'],
    queryFn: async () => {
      try {
        // Load current session
        const sessionData = await AsyncStorage.getItem(FASTING_SESSION_KEY);
        const session = sessionData ? JSON.parse(sessionData) : null;
        
        // Load history
        const historyData = await AsyncStorage.getItem(FASTING_HISTORY_KEY);
        const history = historyData ? JSON.parse(historyData) : [];
        
        // Load water intake
        const waterData = await AsyncStorage.getItem(WATER_INTAKE_KEY);
        const water = waterData ? JSON.parse(waterData) : [];
        
        // Load settings
        const settingsData = await AsyncStorage.getItem(USER_SETTINGS_KEY);
        const userSettings = settingsData ? JSON.parse(settingsData) : defaultSettings;
        
        // Load weight history
        const weightData = await AsyncStorage.getItem(WEIGHT_HISTORY_KEY);
        const weights = weightData ? JSON.parse(weightData) : [];
        
        // Load measurement history
        const measurementData = await AsyncStorage.getItem(MEASUREMENT_HISTORY_KEY);
        const measurements = measurementData ? JSON.parse(measurementData) : [];
        
        // Load coach messages
        const coachData = await AsyncStorage.getItem(COACH_MESSAGES_KEY);
        const messages = coachData ? JSON.parse(coachData) : [];
        
        // Load current plan
        const planData = await AsyncStorage.getItem(CURRENT_PLAN_KEY);
        const plan = planData ? JSON.parse(planData) : null;
        
        // Load reminders
        const remindersData = await AsyncStorage.getItem(REMINDERS_KEY);
        const remindersList = remindersData ? JSON.parse(remindersData) : [];
        
        return { session, history, water, userSettings, weights, measurements, messages, plan, remindersList };
      } catch (error) {
        console.error('Error loading data:', error);
        return { session: null, history: [], water: [], userSettings: defaultSettings, weights: [], measurements: [], messages: [], plan: null, remindersList: [] };
      }
    }
  });

  // Save current session
  const saveSessionMutation = useMutation({
    mutationFn: async (session: FastingSession | null) => {
      if (session) {
        await AsyncStorage.setItem(FASTING_SESSION_KEY, JSON.stringify(session));
      } else {
        await AsyncStorage.removeItem(FASTING_SESSION_KEY);
      }
      return session;
    }
  });

  // Save history
  const saveHistoryMutation = useMutation({
    mutationFn: async (history: FastingSession[]) => {
      await AsyncStorage.setItem(FASTING_HISTORY_KEY, JSON.stringify(history));
      return history;
    }
  });

  // Save water intake
  const saveWaterMutation = useMutation({
    mutationFn: async (water: DailyWaterIntake[]) => {
      await AsyncStorage.setItem(WATER_INTAKE_KEY, JSON.stringify(water));
      return water;
    }
  });

  // Save settings
  const saveSettingsMutation = useMutation({
    mutationFn: async (settings: UserSettings) => {
      await AsyncStorage.setItem(USER_SETTINGS_KEY, JSON.stringify(settings));
      return settings;
    }
  });

  // Save weight history
  const saveWeightMutation = useMutation({
    mutationFn: async (weights: WeightEntry[]) => {
      await AsyncStorage.setItem(WEIGHT_HISTORY_KEY, JSON.stringify(weights));
      return weights;
    }
  });

  // Save measurement history
  const saveMeasurementMutation = useMutation({
    mutationFn: async (measurements: BodyMeasurement[]) => {
      await AsyncStorage.setItem(MEASUREMENT_HISTORY_KEY, JSON.stringify(measurements));
      return measurements;
    }
  });

  // Save coach messages
  const saveCoachMessagesMutation = useMutation({
    mutationFn: async (messages: AICoachMessage[]) => {
      await AsyncStorage.setItem(COACH_MESSAGES_KEY, JSON.stringify(messages));
      return messages;
    }
  });

  // Save current plan
  const savePlanMutation = useMutation({
    mutationFn: async (plan: FastingPlan | null) => {
      if (plan) {
        await AsyncStorage.setItem(CURRENT_PLAN_KEY, JSON.stringify(plan));
      } else {
        await AsyncStorage.removeItem(CURRENT_PLAN_KEY);
      }
      return plan;
    }
  });

  // Save reminders
  const saveRemindersMutation = useMutation({
    mutationFn: async (remindersList: FastingReminder[]) => {
      await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(remindersList));
      return remindersList;
    }
  });

  // Initialize data from storage
  useEffect(() => {
    if (dataQuery.data) {
      setCurrentSession(dataQuery.data.session);
      setFastingHistory(dataQuery.data.history);
      setWaterIntake(dataQuery.data.water);
      setSettings(dataQuery.data.userSettings);
      setWeightHistory(dataQuery.data.weights);
      setMeasurementHistory(dataQuery.data.measurements);
      setCoachMessages(dataQuery.data.messages);
      setCurrentPlan(dataQuery.data.plan);
      setReminders(dataQuery.data.remindersList);
    }
  }, [dataQuery.data]);

  // Start a new fasting session
  const startFasting = (protocolId: string) => {
    const protocol = fastingProtocols.find(p => p.id === protocolId);
    if (!protocol) return;

    const now = Date.now();
    const fastDuration = protocol.fastHours * 60 * 60 * 1000;
    
    const newSession: FastingSession = {
      id: `${now}-${Math.random().toString(36).substr(2, 9)}`,
      protocolId,
      startTime: now,
      endTime: null,
      targetEndTime: now + fastDuration,
      completed: false,
      state: 'fasting',
    };
    
    setCurrentSession(newSession);
    saveSessionMutation.mutate(newSession);
  };

  // End current fasting session
  const endFasting = (completed = true) => {
    if (!currentSession) return;
    
    const now = Date.now();
    const endedSession: FastingSession = {
      ...currentSession,
      endTime: now,
      completed,
      state: 'idle',
    };
    
    // Add to history
    const updatedHistory = [endedSession, ...fastingHistory];
    setFastingHistory(updatedHistory);
    saveHistoryMutation.mutate(updatedHistory);
    
    // Clear current session
    setCurrentSession(null);
    saveSessionMutation.mutate(null);
  };

  // Switch to eating window
  const startEating = () => {
    if (!currentSession) return;
    
    const now = Date.now();
    const protocol = fastingProtocols.find(p => p.id === currentSession.protocolId);
    if (!protocol) return;
    
    const eatDuration = protocol.eatHours * 60 * 60 * 1000;
    
    const updatedSession: FastingSession = {
      ...currentSession,
      state: 'eating',
      endTime: now,
      targetEndTime: now + eatDuration,
      completed: true,
    };
    
    setCurrentSession(updatedSession);
    saveSessionMutation.mutate(updatedSession);
    
    // Add completed fast to history
    const completedFast: FastingSession = {
      ...currentSession,
      endTime: now,
      completed: true,
    };
    
    const updatedHistory = [completedFast, ...fastingHistory];
    setFastingHistory(updatedHistory);
    saveHistoryMutation.mutate(updatedHistory);
  };

  // Add water intake
  const addWater = (amount: number) => {
    const now = Date.now();
    const today = getDateString(now);
    
    const waterEntry = {
      id: `${now}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: now,
      amount,
    };
    
    // Find or create today's entry
    const todayIndex = waterIntake.findIndex(entry => entry.date === today);
    let updatedWaterIntake: DailyWaterIntake[];
    
    if (todayIndex >= 0) {
      // Update existing entry
      const updatedToday = {
        ...waterIntake[todayIndex],
        total: waterIntake[todayIndex].total + amount,
        entries: [...waterIntake[todayIndex].entries, waterEntry],
      };
      
      updatedWaterIntake = [...waterIntake];
      updatedWaterIntake[todayIndex] = updatedToday;
    } else {
      // Create new entry for today
      const newToday: DailyWaterIntake = {
        date: today,
        total: amount,
        entries: [waterEntry],
      };
      
      updatedWaterIntake = [newToday, ...waterIntake];
    }
    
    setWaterIntake(updatedWaterIntake);
    saveWaterMutation.mutate(updatedWaterIntake);
  };

  // Update user settings
  const updateSettings = (newSettings: Partial<UserSettings>) => {
    const updatedSettings = { ...settings, ...newSettings };
    setSettings(updatedSettings);
    saveSettingsMutation.mutate(updatedSettings);
  };

  // Get today's water intake
  const getTodayWaterIntake = (): DailyWaterIntake => {
    const today = getDateString(Date.now());
    const todayEntry = waterIntake.find(entry => entry.date === today);
    
    if (todayEntry) {
      return todayEntry;
    }
    
    return {
      date: today,
      total: 0,
      entries: [],
    };
  };

  // Add weight entry
  const addWeightEntry = (weight: number, notes?: string) => {
    const now = Date.now();
    const weightEntry: WeightEntry = {
      id: `${now}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: now,
      weight,
      notes,
    };
    
    const updatedWeights = [weightEntry, ...weightHistory];
    setWeightHistory(updatedWeights);
    saveWeightMutation.mutate(updatedWeights);
  };

  // Add body measurement
  const addBodyMeasurement = (measurement: Omit<BodyMeasurement, 'id' | 'timestamp'>) => {
    const now = Date.now();
    const measurementEntry: BodyMeasurement = {
      id: `${now}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: now,
      ...measurement,
    };
    
    const updatedMeasurements = [measurementEntry, ...measurementHistory];
    setMeasurementHistory(updatedMeasurements);
    saveMeasurementMutation.mutate(updatedMeasurements);
  };

  // Add coach message
  const addCoachMessage = (message: Omit<AICoachMessage, 'id' | 'timestamp'>) => {
    const now = Date.now();
    const coachMessage: AICoachMessage = {
      id: `${now}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: now,
      ...message,
    };
    
    const updatedMessages = [coachMessage, ...coachMessages];
    setCoachMessages(updatedMessages);
    saveCoachMessagesMutation.mutate(updatedMessages);
  };

  // Set current plan
  const setFastingPlan = (planId: string | null) => {
    if (!planId) {
      setCurrentPlan(null);
      savePlanMutation.mutate(null);
      return;
    }
    
    const plan = fastingPlans.find(p => p.id === planId);
    if (plan) {
      setCurrentPlan(plan);
      savePlanMutation.mutate(plan);
    }
  };

  // Generate AI coach recommendation
  const generateCoachRecommendation = async (userProfile: UserProfile) => {
    try {
      const response = await fetch('https://toolkit.rork.com/text/llm/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: 'You are an AI intermittent fasting coach. Provide personalized, encouraging, and actionable advice based on the user\'s profile and progress. Keep responses concise and motivational.'
            },
            {
              role: 'user',
              content: `Please analyze my fasting profile and provide a personalized recommendation:\n\nUser Info:\n- Name: ${userProfile.personalInfo.name || 'User'}\n- Age: ${userProfile.personalInfo.age || 'Not specified'}\n- Goals: ${userProfile.personalInfo.goals?.join(', ') || 'Not specified'}\n- Current Plan: ${userProfile.currentPlan?.name || 'None'}\n\nRecent Progress:\n- Fasting sessions completed: ${userProfile.weightHistory.length}\n- Latest weight: ${userProfile.weightHistory[0]?.weight || 'Not recorded'} ${userProfile.personalInfo.weightUnit}\n\nPlease provide a specific, actionable recommendation to help me improve my fasting journey.`
            }
          ]
        })
      });
      
      const data = await response.json();
      
      if (data.completion) {
        addCoachMessage({
          type: 'recommendation',
          title: 'Personalized Recommendation',
          message: data.completion,
          actionable: true,
        });
      }
    } catch (error) {
      console.error('Error generating coach recommendation:', error);
      addCoachMessage({
        type: 'tip',
        title: 'Stay Consistent',
        message: 'Remember, consistency is key to successful intermittent fasting. Focus on maintaining your eating window and staying hydrated.',
        actionable: false,
      });
    }
  };

  return {
    // State
    currentSession,
    fastingHistory,
    settings,
    isLoading: dataQuery.isLoading,
    
    // Water
    todayWaterIntake: getTodayWaterIntake(),
    waterIntake,
    
    // Weight & Measurements
    weightHistory,
    measurementHistory,
    
    // AI Coach
    coachMessages,
    currentPlan,
    
    // Reminders
    reminders,
    
    // Actions
    startFasting,
    endFasting,
    startEating,
    addWater,
    updateSettings,
    addWeightEntry,
    addBodyMeasurement,
    addCoachMessage,
    setFastingPlan,
    generateCoachRecommendation,
    
    // Reminder actions
    addReminder: (reminder: Omit<FastingReminder, 'id' | 'createdAt'>) => {
      const now = Date.now();
      const newReminder: FastingReminder = {
        id: `${now}-${Math.random().toString(36).substr(2, 9)}`,
        createdAt: now,
        ...reminder,
      };
      
      const updatedReminders = [...reminders, newReminder];
      setReminders(updatedReminders);
      saveRemindersMutation.mutate(updatedReminders);
      return newReminder;
    },
    updateReminder: (id: string, updates: Partial<FastingReminder>) => {
      const updatedReminders = reminders.map(reminder => 
        reminder.id === id ? { ...reminder, ...updates } : reminder
      );
      setReminders(updatedReminders);
      saveRemindersMutation.mutate(updatedReminders);
    },
    deleteReminder: (id: string) => {
      const updatedReminders = reminders.filter(reminder => reminder.id !== id);
      setReminders(updatedReminders);
      saveRemindersMutation.mutate(updatedReminders);
    },
  };
});

// Custom hook for filtered fasting history
export const useRecentFastingHistory = (limit = 7) => {
  const { fastingHistory } = useFasting();
  
  return fastingHistory.slice(0, limit);
};